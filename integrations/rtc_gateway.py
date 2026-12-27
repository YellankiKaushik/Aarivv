"""Authenticated, audio-only Pipecat SmallWebRTC gateway for an Aariv preview.
Run in a PRIVATE single-process HTTPS/media worker, not a Vercel function.
No raw audio, transcript, grant, SDP or key is logged or stored by this service.
"""
import asyncio
import hashlib
import hmac
import ipaddress
import json
import os
import re
import time
import uuid

def admitted_offer(raw,stamp,signature,secret,now=None):
    now=time.time() if now is None else now
    if not re.fullmatch(r"[0-9]{10}",stamp or "") or abs(now-int(stamp))>20 or not re.fullmatch(r"[a-f0-9]{64}",signature or "") or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",secret or "") or not 1<=len(raw)<=30000:
        raise ValueError("Invalid signed offer")
    expected=hmac.new(secret.encode(),stamp.encode()+b"\n"+raw,hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected,signature):raise ValueError("Invalid signed offer")
    data=json.loads(raw)
    if not isinstance(data,dict) or set(data)!={"id","grant","lang","seconds","type","sdp"} or str(uuid.UUID(data["id"]))!=data["id"] or not re.fullmatch(r"[a-f0-9]{64}",data["grant"]) or data["lang"] not in ("en-IN","hi-IN","te-IN") or type(data["seconds"]) is not int or not 1<=data["seconds"]<=20 or data["type"]!="offer":
        raise ValueError("Invalid signed offer")
    sdp=data["sdp"]
    if not isinstance(sdp,str) or not 32<=len(sdp)<=24000 or not sdp.startswith("v=0") or re.search(r"[^\x09\x0a\x0d\x20-\x7e]",sdp):raise ValueError("Invalid audio offer")
    lines=sdp.splitlines()
    media=[line for line in lines if line.startswith("m=")]
    if len(media)!=1 or not re.fullmatch(r"m=audio \d+ UDP/TLS/RTP/SAVPF \d+(?: \d+)*",media[0]) or not all(x in sdp for x in ("a=fingerprint:","a=ice-ufrag:","a=ice-pwd:")):raise ValueError("Invalid audio offer")
    # Public worker must not send ICE probes to private/loopback/metadata hosts.
    # Keep bounded numeric global UDP candidates only. Peer-reflexive ICE can
    # still be established by the browser from behind a NAT.
    safe=[];n=0
    for line in lines:
        if line.startswith("a=candidate:"):
            fields=line.split()
            try:
                n+=1
                if n>32:raise ValueError("Too many candidates")
                ip=ipaddress.ip_address(fields[4])
                if not ip.is_global or ip.is_multicast or fields[2].lower()!="udp" or not 1024<=int(fields[5])<=65535:continue
                # Drop related/private address fields; retain only standard
                # candidate attributes required for ICE connectivity.
                if len(fields)<8 or fields[6]!="typ" or fields[7] not in ("host","srflx","prflx","relay"):continue
                line=" ".join(fields[:8])
            except (IndexError,ValueError):
                if n>32:raise
                continue
        if line.startswith("c="):
            if re.fullmatch(r"c=IN IP4 [^ ]+",line):line="c=IN IP4 0.0.0.0"
            elif re.fullmatch(r"c=IN IP6 [^ ]+",line):line="c=IN IP6 ::"
            else:raise ValueError("Invalid connection address")
        safe.append(line)
    data["sdp"]="\r\n".join(safe)+"\r\n"
    return data

def create_app():
    from fastapi import FastAPI,Request
    from fastapi.responses import JSONResponse
    from loguru import logger
    from pipecat.transports.smallwebrtc.request_handler import SmallWebRTCRequestHandler,SmallWebRTCRequest,ConnectionMode
    from pipecat.transports.smallwebrtc.transport import SmallWebRTCTransport
    from pipecat.transports.base_transport import TransportParams
    from pipecat_webrtc import run_capture
    # Pipecat log details may include SDP. Do not use debug sinks in this service.
    logger.remove()
    secret=os.environ.get("AARIV_RTC_WORKER_TOKEN","")
    if not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",secret):raise RuntimeError("Private RTC signing token required")
    if not os.environ.get("AARIV_WORKER_URL","").startswith("https://"):raise RuntimeError("Exact protected Aariv origin required")
    app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
    # An independent worker is explicitly single-session; durable provider
    # admission remains the owner-scoped Supabase RPC before any SDK stream.
    seen={};active=set();lock=asyncio.Lock()
    @app.get("/health")
    async def health():return {"ok":True,"app":"aariv-rtc","paidProbe":False}
    @app.post("/v1/rtc/offer")
    async def offer(request:Request):
        raw=bytearray()
        try:
            if request.headers.get("content-type","").split(";")[0]!="application/json":raise ValueError()
            async for chunk in request.stream():
                raw.extend(chunk)
                if len(raw)>30000:raise ValueError()
            data=admitted_offer(bytes(raw),request.headers.get("x-aariv-time"),request.headers.get("x-aariv-signature"),secret)
        except Exception:return JSONResponse({"ok":False},status_code=403)
        async with lock:
            now=time.time()
            for key,t in list(seen.items()):
                if t<now:seen.pop(key)
            if data["id"] in seen or active or len(seen)>=128:return JSONResponse({"ok":False},status_code=409)
            seen[data["id"]]=now+300;active.add(data["id"])
        handler=SmallWebRTCRequestHandler(ice_servers=[],connection_mode=ConnectionMode.SINGLE)
        task=None
        async def cleanup():
            try:await handler.close()
            finally:active.discard(data["id"])
        async def run(connection):
            try:
                transport=SmallWebRTCTransport(webrtc_connection=connection,params=TransportParams(audio_in_enabled=True,audio_out_enabled=False,audio_in_sample_rate=16000,audio_in_channels=1))
                await run_capture(transport,{"lang":data["lang"],"seconds":data["seconds"],"realtime":True,"hosted_grant":data["grant"]})
            except Exception:pass  # caller sees bounded status/failure, not secrets
            finally:await cleanup()
        async def connected(connection):
            nonlocal task
            task=asyncio.create_task(run(connection))
        try:
            answer=await asyncio.wait_for(handler.handle_web_request(SmallWebRTCRequest(sdp=data["sdp"],type="offer"),connected),timeout=10)
            if not task or not isinstance(answer,dict) or answer.get("type")!="answer" or not isinstance(answer.get("sdp"),str) or len(answer["sdp"])>24000:raise RuntimeError()
            return {"type":"answer","sdp":answer["sdp"]}
        except Exception:
            if task:task.cancel();await asyncio.gather(task,return_exceptions=True)
            await cleanup()
            return JSONResponse({"ok":False},status_code=503)
    return app

if __name__=="__main__":
    # HTTPS reverse proxy/private media host is the operator's responsibility.
    # No public bind by default, no access logs containing request details.
    import uvicorn
    uvicorn.run(create_app(),host="127.0.0.1",port=7861,access_log=False,workers=1)
