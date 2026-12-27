import asyncio
import hashlib
import hmac
import json
import time
import unittest
import uuid
from types import SimpleNamespace

from livekit_gateway import RoomCapture, admitted_room, gateway_enabled
from realtime_capture import RealtimeCapture


def data():
    i=str(uuid.uuid4())
    return dict(id=i,grant='a'*64,lang='te-IN',seconds=1,room='aariv-'+i,participant='user-'+i,worker='worker-'+i,workerToken='a.b.c',cleanupToken='d.e.f')


class Room:
    def __init__(self):
        self.events={};self.remote_participants={};self.closed=False
    def on(self,event):
        def register(fn):self.events[event]=fn;return fn
        return register
    async def connect(self,url,token):pass
    async def disconnect(self):self.closed=True


class AudioStream:
    def __init__(self,track,*,sample_rate,num_channels):
        assert sample_rate==16000 and num_channels==1
        self.frames=iter([SimpleNamespace(frame=SimpleNamespace(data=b'\0'*32000))])
    def __aiter__(self):return self
    async def __anext__(self):
        try:return next(self.frames)
        except StopIteration:raise StopAsyncIteration
    async def aclose(self):pass


class GatewayTests(unittest.IsolatedAsyncioTestCase):
    def test_gateway_requires_explicit_opt_in(self):
        for value in ({}, {"LIVEKIT_ENABLED":"false"}, {"LIVEKIT_ENABLED":"TRUE"}):
            self.assertFalse(gateway_enabled(value))
        self.assertTrue(gateway_enabled({"LIVEKIT_ENABLED":"true"}))

    def test_signed_room_validation(self):
        d=data();secret='b'*32;stamp=str(int(time.time()))
        def sign(obj):
            raw=json.dumps(obj).encode();return raw,hmac.new(secret.encode(),stamp.encode()+b'\n'+raw,hashlib.sha256).hexdigest()
        raw,signature=sign(d);self.assertEqual(admitted_room(raw,stamp,signature,secret),d)
        with self.assertRaises(ValueError):admitted_room(raw,stamp,'c'*64,secret)
        with self.assertRaises(ValueError):admitted_room(raw,stamp,signature,secret,now=int(stamp)+21)
        raw,signature=sign({**d,'room':'other'});
        with self.assertRaises(ValueError):admitted_room(raw,stamp,signature,secret)

    async def test_no_provider_before_first_audio_and_cleanup(self):
        d=data();capture=RealtimeCapture(1,'te-IN');calls=[];revoked=[]
        async def configure(c,grant):
            self.assertEqual(grant,d['grant']);self.assertEqual(c.received,32000);calls.append(grant);c.session_end=True
        rtc=SimpleNamespace(Room=Room,AudioStream=AudioStream,TrackKind=SimpleNamespace(KIND_AUDIO='audio'))
        session=RoomCapture(rtc,'wss://fixture.livekit.cloud',d,capture,configure,lambda url,body:revoked.append(body['participant']))
        session.room.name=d['room'];await session.connect();runner=asyncio.create_task(session.run());await asyncio.sleep(0)
        self.assertEqual(calls,[])
        session.room.events['track_subscribed'](SimpleNamespace(kind='audio'),None,SimpleNamespace(identity=d['participant']))
        await asyncio.wait_for(runner,2)
        self.assertEqual(calls,[d['grant']]);self.assertEqual(revoked,[d['participant']]);self.assertTrue(session.room.closed);self.assertFalse(capture.cancelled)

    async def test_unexpected_participant_cancels_before_provider(self):
        d=data();capture=RealtimeCapture(1,'en-IN');calls=[]
        async def configure(c,grant):calls.append(grant)
        rtc=SimpleNamespace(Room=Room,AudioStream=AudioStream,TrackKind=SimpleNamespace(KIND_AUDIO='audio'))
        session=RoomCapture(rtc,'wss://fixture.livekit.cloud',d,capture,configure,lambda *_:None)
        session.room.events['participant_connected'](SimpleNamespace(identity='unexpected'))
        await asyncio.wait_for(session.run(),2);self.assertEqual(calls,[]);self.assertTrue(capture.cancelled)


if __name__=='__main__':unittest.main()
