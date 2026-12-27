"""Private hosted realtime worker control. No browser key or audio persistence.
Transport adapters use this bounded bridge; the same authorized provider key is
proven with a per-grant HMAC, and Postgres reserves quota before the socket opens.
"""
import asyncio
import hashlib
import hmac
import json
import os
import re
import urllib.request
import urllib.parse

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_):
        raise RuntimeError("Worker redirect denied")

class HostedRealtime:
    def __init__(self, origin, token, key, *, request=None):
        url=urllib.parse.urlsplit(origin)
        if url.scheme!="https" or not url.hostname or url.username or url.password or url.path or url.query or url.fragment or not re.fullmatch(r"[a-f0-9]{64}",token) or not key:
            raise ValueError("Use exact private HTTPS origin, worker grant and server-side provider key")
        self.origin,self.token,self.key=origin,token,key
        self.request=request or self._request

    def _request(self, path, body):
        if path not in ("start","event"):
            raise ValueError("Invalid worker operation")
        headers={"Content-Type":"application/json","Authorization":"Bearer "+self.token}
        bypass=os.environ.get("AARIV_VERCEL_BYPASS")
        if bypass:headers["x-vercel-protection-bypass"]=bypass
        req=urllib.request.Request(self.origin+"/api/realtime/"+path,
            data=json.dumps(body,ensure_ascii=False).encode(),method="POST",
            headers=headers)
        with urllib.request.build_opener(NoRedirect()).open(req,timeout=5) as response:
            raw=response.read(100001)
            if len(raw)>100000:raise RuntimeError("Oversized worker response")
            data=json.loads(raw)
            if not data.get("ok") or not isinstance(data.get("data"),dict):raise RuntimeError("Realtime admission denied")
            return data["data"]

    async def run(self,capture,connect,audio_input,end_input):
        proof=hmac.new(self.key.encode(),("realtime\0"+self.token).encode(),hashlib.sha256).hexdigest()
        admission=await asyncio.to_thread(self.request,"start",{"lang":capture.lang,"seconds":capture.cap//32000,"consent":True,"proof":proof})
        session=admission.get("id")
        if admission.get("status")!="started" or not isinstance(session,str) or not re.fullmatch(r"[0-9a-f-]{36}",session):
            raise RuntimeError("Realtime authorization unavailable")
        latest={"status":"listening","partial":"","final":""}
        # Don't persist private hosted transcripts on the worker's filesystem.
        def report(event):
            nonlocal latest
            latest={"status":event["status"] if event["status"] in ("ready","cancelled","failed") else "listening",
                    "partial":event["partial"] if event["status"]=="listening" else "",
                    "final":event["final"] if event["status"]=="ready" else ""}
        capture.status=report
        seq=0
        stream=asyncio.create_task(capture.run(connect,audio_input,end_input))
        try:
            while not stream.done():
                await asyncio.sleep(.8)
                if stream.done():break
                result=await asyncio.to_thread(self.request,"event",{"id":session,"seq":seq+1,"proof":proof,**latest})
                if result.get("status")=="accepted":seq+=1
                elif result.get("status")!="slow":
                    capture.cancel()
                    raise RuntimeError("Realtime session revoked; deliberate re-arm required")
            try:transcript=await stream
            except Exception:
                latest={"status":"failed","partial":"","final":""}
                await asyncio.to_thread(self.request,"event",{"id":session,"seq":seq+1,"proof":proof,**latest})
                raise
            # Provider has closed; now publish terminal receipt only.
            if not transcript and latest["status"]=="listening":latest={"status":"cancelled","partial":"","final":""}
            await asyncio.sleep(.25)
            ack=await asyncio.to_thread(self.request,"event",{"id":session,"seq":seq+1,"proof":proof,**latest})
            if ack.get("status")!="accepted":raise RuntimeError("Realtime final receipt not confirmed")
            return transcript
        finally:
            if not stream.done():
                capture.cancel()
                stream.cancel()
                await asyncio.gather(stream,return_exceptions=True)
