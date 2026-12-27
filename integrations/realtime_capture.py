"""Documented Sarvam realtime streaming shared by both RTC transports.

Local operator only: one 1-20s explicitly armed session/day, existing model quota,
no automatic reconnect, no automatic extraction or speech calls. A connection
loss is terminal; deliberate re-arm is required on a later authorized session.
Partial text is local review only; require session.end before final import.
"""
import asyncio
import base64
import json
import os
import subprocess
import time
import uuid
from pathlib import Path
from aariv_bridge import PRIVATE, LANGS


class RealtimeCapture:
    def __init__(self, seconds, lang, *, status=lambda _: None):
        if not isinstance(seconds, int) or not 1 <= seconds <= 20 or lang not in LANGS:
            raise ValueError("Invalid realtime capture bounds")
        self.cap = seconds * 32000
        self.lang = lang
        self.status = status
        self.id = uuid.uuid4().hex
        self.queue = asyncio.Queue(maxsize=128)
        self.sent = 0
        self.received = 0
        self.cancelled = False
        self.ended = False
        self.finals = {}
        self.partials = {}
        self.session_end = False
        self.changed = asyncio.Event()

    def report(self, state):
        self.status({"id":self.id,"status":state,"partial":" ".join(self.partials[k] for k in sorted(self.partials)),"final":" ".join(self.finals[k] for k in sorted(self.finals)) if state=="ready" else "","updatedAt":int(time.time()*1000)})

    def push(self, pcm):
        if self.cancelled or self.ended:
            return
        if not isinstance(pcm, bytes) or not pcm or len(pcm)%2 or len(pcm)>64000:
            self.cancel();return
        data=pcm[:self.cap-self.received]
        self.received+=len(data)
        try:
            if data:self.queue.put_nowait(data)
        except asyncio.QueueFull:
            self.cancel();return
        if self.received>=self.cap:self.end()

    def end(self):
        self.ended=True
        self.changed.set()

    def cancel(self):
        self.cancelled=True
        self.ended=True
        self.changed.set()
        while not self.queue.empty():self.queue.get_nowait()
        self.partials.clear();self.finals.clear()
        self.report('cancelled')

    async def run(self, connect, audio_input, end_input):
        if self.cancelled:return None
        self.report('connecting')
        try:
            async with asyncio.timeout(self.cap/32000+15):
                async with connect() as ws:
                    self.report('listening')
                    async def send():
                        while not self.cancelled:
                            if self.ended and self.queue.empty():
                                await ws.send_realtime_end(end_input());return
                            try:chunk=await asyncio.wait_for(self.queue.get(),timeout=.1)
                            except TimeoutError:continue
                            if self.cancelled:return
                            await ws.send_realtime_audio_input(audio_input(audio=base64.b64encode(chunk).decode('ascii')))
                            self.sent+=len(chunk)
                    async def receive():
                        async for m in ws:
                            event=getattr(m,'event',None)
                            if self.cancelled:return
                            if event in ('transcript.partial','transcript.final'):
                                idx,text=getattr(m,'utterance_idx',None),getattr(m,'text',None)
                                if not isinstance(idx,int) or not 0<=idx<100 or not isinstance(text,str) or len(text)>4000:raise RuntimeError('Invalid transcript event')
                                if event=='transcript.final':
                                    if idx in self.finals and self.finals[idx]!=text:raise RuntimeError('Conflicting final transcript')
                                    self.finals[idx]=text;self.partials.pop(idx,None)
                                elif idx not in self.finals:self.partials[idx]=text
                                if sum(map(len,self.finals.values()))+sum(map(len,self.partials.values()))>12000:raise RuntimeError('Transcript too large')
                                self.report('listening')
                            elif event=='error':raise RuntimeError('Realtime provider error; no retry')
                            elif event=='session.end':
                                self.session_end=True;return
                        raise RuntimeError('Realtime connection ended without receipt')
                    sender=asyncio.create_task(send());receiver=asyncio.create_task(receive())
                    try:
                        while not self.cancelled:
                            if (PRIVATE/('realtime-cancel-'+self.id)).exists():
                                (PRIVATE/('realtime-cancel-'+self.id)).unlink(missing_ok=True)
                                self.cancel();break
                            if receiver.done():
                                await receiver;await sender;break
                            if sender.done() and sender.exception():await sender
                            await asyncio.sleep(.03)
                    finally:
                        for task in (sender,receiver):
                            if not task.done():task.cancel()
                        await asyncio.gather(sender,receiver,return_exceptions=True)
            if self.cancelled:return None
            if not self.ended or not self.session_end or self.sent!=self.received or not self.finals:raise RuntimeError('No complete realtime transcript')
            self.partials.clear();self.report('ready');return ' '.join(self.finals[k] for k in sorted(self.finals)).strip()
        except (Exception,asyncio.CancelledError):
            if not self.cancelled:self.partials.clear();self.finals.clear();self.report('failed')
            raise


def private_status(value):
    PRIVATE.mkdir(parents=True,exist_ok=True)
    path=PRIVATE/'realtime-status.json';temp=PRIVATE/('realtime-'+uuid.uuid4().hex+'.tmp')
    try:
        temp.write_text(json.dumps(value,ensure_ascii=False),encoding='utf-8');os.replace(temp,path)
    finally:temp.unlink(missing_ok=True)


def configure_realtime(capture, hosted_grant=None):
    """Load only the realtime key from private local env after arming, reserve globally."""
    if capture.cancelled:raise ValueError('Realtime capture already cancelled')
    hosted=bool(hosted_grant or os.environ.get('AARIV_WORKER_URL') or os.environ.get('AARIV_WORKER_TOKEN'))
    from dotenv import dotenv_values
    from sarvamai import AsyncSarvamAI, RealtimeAudioInput, RealtimeEnd
    root=Path(__file__).resolve().parents[1];e=dotenv_values(root/'.env',interpolate=False)
    key=os.environ.get('SARVAM_API_KEY') or e.get('SARVAM_API_KEY')
    if not key or (os.environ.get('SARVAM_REALTIME_ENABLED') or e.get('SARVAM_REALTIME_ENABLED'))!='true':raise ValueError('Realtime not privately enabled')
    if hosted:
        from hosted_realtime import HostedRealtime
        bridge=HostedRealtime(os.environ.get('AARIV_WORKER_URL',''),hosted_grant or os.environ.get('AARIV_WORKER_TOKEN',''),key)
        client=AsyncSarvamAI(api_subscription_key=key)
        return bridge.run(capture,lambda:client.speech_to_text_realtime_streaming.connect(language_code=capture.lang,model='saaras:v4',stream_type='fast'),RealtimeAudioInput,RealtimeEnd)
    reserve_env={k:v for k,v in os.environ.items() if not k.upper().startswith('SARVAM_')}
    for k in ('SARVAM_API_KEY','SARVAM_REALTIME_ENABLED','SARVAM_LIVE_ENABLED','SARVAM_CREDIT_BALANCE_CONFIRMED','SARVAM_DAILY_CALL_LIMIT','SARVAM_SESSION_CALL_LIMIT'):
        if e.get(k) is not None:reserve_env[k]=e[k]
    reserve_env['SARVAM_API_KEY']=key
    subprocess.run(['node','scripts/reserve-realtime.mjs','--confirm-paid'],cwd=root,env=reserve_env,check=True,timeout=5,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    client=AsyncSarvamAI(api_subscription_key=key)
    return capture.run(lambda:client.speech_to_text_realtime_streaming.connect(language_code=capture.lang,model='saaras:v4',stream_type='fast'),RealtimeAudioInput,RealtimeEnd)
