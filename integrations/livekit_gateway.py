"""One room / participant / approved audio turn via the real LiveKit RTC SDK.

The signed dispatch carries expiring scoped room tokens, not account API keys.
No transcription or Sarvam call before actual microphone frames and durable
admission. The LiveKit Cloud room participant is revoked on cleanup.
"""
import asyncio
import hashlib
import hmac
import json
import os
import re
import time
import urllib.request
import uuid


def gateway_enabled(environ=None):
    # Default-deny on the worker too, independent of the frontend or Vercel.
    return (os.environ if environ is None else environ).get("LIVEKIT_ENABLED") == "true"


def admitted_room(raw,stamp,signature,secret,now=None):
    now=time.time() if now is None else now
    if not re.fullmatch(r"[0-9]{10}",stamp or "") or abs(now-int(stamp))>20 or not re.fullmatch(r"[a-f0-9]{64}",signature or "") or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",secret or "") or not 1<=len(raw)<=12000:
        raise ValueError("Invalid signed room")
    if not hmac.compare_digest(hmac.new(secret.encode(),stamp.encode()+b"\n"+raw,hashlib.sha256).hexdigest(),signature):raise ValueError("Invalid signed room")
    d=json.loads(raw)
    if not isinstance(d,dict) or set(d)!={"id","grant","lang","seconds","room","participant","worker","workerToken","cleanupToken"}:raise ValueError("Invalid room fields")
    i=d["id"]
    if str(uuid.UUID(i))!=i or d["room"]!="aariv-"+i or d["participant"]!="user-"+i or d["worker"]!="worker-"+i or not re.fullmatch(r"[a-f0-9]{64}",d["grant"]) or d["lang"] not in ("en-IN","hi-IN","te-IN") or type(d["seconds"]) is not int or not 1<=d["seconds"]<=20:raise ValueError("Invalid room scope")
    for field in ("workerToken","cleanupToken"):
        if not isinstance(d[field],str) or len(d[field])>4096 or not re.fullmatch(r"[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+",d[field]):raise ValueError("Invalid scoped token")
    return d


def revoke_participant(url,data):
    # Operator-selected LiveKit Cloud origin, never a browser-selected URL.
    # RoomAdmin token is scoped to the random session room, not the account.
    if not re.fullmatch(r"wss://[-a-z0-9]+\.livekit\.cloud",url):raise ValueError("Invalid LiveKit Cloud origin")
    from hosted_realtime import NoRedirect
    req=urllib.request.Request("https://"+url[6:]+"/twirp/livekit.RoomService/RemoveParticipant",method="POST",data=json.dumps({"room":data["room"],"identity":data["participant"],"revoke_token_ts":int(time.time())}).encode(),headers={"Authorization":"Bearer "+data["cleanupToken"],"Content-Type":"application/json"})
    with urllib.request.build_opener(NoRedirect()).open(req,timeout=5) as response:
        return response.status==200


class RoomCapture:
    def __init__(self,rtc,url,data,capture,configure,revoke=revoke_participant):
        self.rtc,self.url,self.data,self.capture,self.configure,self.revoke=rtc,url,data,capture,configure,revoke
        self.room=rtc.Room();self.first=asyncio.Event();self.stopped=asyncio.Event();self.reader=None;self.stream=None
        self.install_events()
    def stop(self):
        self.stopped.set()
        if not self.capture.session_end:self.capture.cancel()
    def install_events(self):
        @self.room.on("participant_connected")
        def on_participant(participant):
            if participant.identity!=self.data["participant"]:self.stop()
        @self.room.on("participant_disconnected")
        def on_leave(participant):
            if participant.identity==self.data["participant"] and not self.capture.ended:self.stop()
        @self.room.on("reconnecting")
        def on_reconnect():self.stop()
        @self.room.on("disconnected")
        def on_disconnect(*_):
            if not self.capture.session_end:self.stop()
        @self.room.on("track_subscribed")
        def on_track(track,publication,participant):
            if participant.identity!=self.data["participant"] or track.kind!=self.rtc.TrackKind.KIND_AUDIO or self.reader is not None:
                self.stop();return
            if not self.stopped.is_set():self.reader=asyncio.create_task(self.collect(track))
    async def collect(self,track):
        audio=self.rtc.AudioStream(track,sample_rate=16000,num_channels=1)
        try:
            async for event in audio:
                if self.stopped.is_set():break
                samples=bytes(event.frame.data)
                if not samples:continue
                self.capture.push(samples);self.first.set()
                if self.capture.ended:break
            if not self.capture.ended:self.stop()
        except Exception:self.stop()
        finally:await audio.aclose()
    async def connect(self):
        await asyncio.wait_for(self.room.connect(self.url,self.data["workerToken"]),timeout=8)
        if self.room.name!=self.data["room"] or any(p.identity!=self.data["participant"] for p in self.room.remote_participants.values()):raise RuntimeError("Room scope denied")
    async def run(self):
        first=asyncio.create_task(self.first.wait());stop=asyncio.create_task(self.stopped.wait())
        try:
            done,_=await asyncio.wait((first,stop),timeout=25,return_when=asyncio.FIRST_COMPLETED)
            if first not in done or self.stopped.is_set() or self.capture.cancelled:return
            # HostedRealtime reserves quota before opening the actual SDK socket.
            self.stream=asyncio.create_task(self.configure(self.capture,self.data["grant"]))
            done,_=await asyncio.wait((self.stream,stop),timeout=43,return_when=asyncio.FIRST_COMPLETED)
            if self.stream in done:await self.stream
            else:self.stop()
        finally:
            for task in (first,stop):task.cancel()
            await asyncio.gather(first,stop,return_exceptions=True)
            await self.close()
    async def close(self):
        self.stop()
        for task in (self.reader,self.stream):
            if task and not task.done():task.cancel();await asyncio.gather(task,return_exceptions=True)
        # Best-effort explicit revocation even when the client failed to join.
        try:await asyncio.to_thread(self.revoke,self.url,self.data)
        except Exception:pass # token also expires; never log credentials
        try:await asyncio.wait_for(self.room.disconnect(),timeout=5)
        except Exception:pass


def create_app():
    from fastapi import FastAPI,Request
    from fastapi.responses import JSONResponse
    from livekit import rtc
    from realtime_capture import RealtimeCapture,configure_realtime
    url=os.environ.get("LIVEKIT_URL","");secret=os.environ.get("AARIV_RTC_WORKER_TOKEN","")
    if not re.fullmatch(r"wss://[-a-z0-9]+\.livekit\.cloud",url) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",secret) or not os.environ.get("AARIV_WORKER_URL","").startswith("https://"):raise RuntimeError("Private LiveKit Cloud gateway configuration required")
    app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None);lock=asyncio.Lock();seen={};active=set()
    @app.get("/health")
    async def health():return {"ok":True,"app":"aariv-livekit","paidProbe":False}
    @app.post("/v1/livekit/arm")
    async def arm(request:Request):
        if not gateway_enabled():return JSONResponse({"ok":False},status_code=403)
        raw=bytearray()
        try:
            if request.headers.get("content-type","").split(";")[0]!="application/json":raise ValueError()
            async for chunk in request.stream():
                raw.extend(chunk)
                if len(raw)>12000:raise ValueError()
            d=admitted_room(bytes(raw),request.headers.get("x-aariv-time"),request.headers.get("x-aariv-signature"),secret)
        except Exception:return JSONResponse({"ok":False},status_code=403)
        async with lock:
            now=time.time()
            for key,t in list(seen.items()):
                if t<now:seen.pop(key)
            if d["id"] in seen or active or len(seen)>=128:return JSONResponse({"ok":False},status_code=409)
            seen[d["id"]]=now+300;active.add(d["id"])
        session=RoomCapture(rtc,url,d,RealtimeCapture(d["seconds"],d["lang"]),configure_realtime)
        try:await session.connect()
        except Exception:
            await session.close();active.discard(d["id"]);return JSONResponse({"ok":False},status_code=503)
        async def serve():
            try:await session.run()
            except Exception:pass
            finally:active.discard(d["id"])
        asyncio.create_task(serve());return {"ready":True}
    return app


if __name__=="__main__":
    import uvicorn
    uvicorn.run(create_app(),host="127.0.0.1",port=7862,access_log=False,workers=1)
