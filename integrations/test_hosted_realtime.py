import asyncio
import hashlib
import hmac
import io
import unittest
import zipfile
from hosted_realtime import HostedRealtime
from prepare_document import package_pages

class Capture:
    lang="te-IN"
    cap=8*32000
    def __init__(self):self.started=False;self.cancelled=False
    async def run(self,*_):
        self.started=True
        self.status({"status":"listening","partial":"test","final":""})
        self.status({"status":"ready","partial":"","final":"test final"})
        return "test final"
    def cancel(self):self.cancelled=True

class HostedTests(unittest.IsolatedAsyncioTestCase):
    async def test_reserve_before_capture_and_final(self):
        capture=Capture();calls=[];token="a"*64
        def request(path,body):
            calls.append((path,body.copy()))
            if path=="start":
                self.assertFalse(capture.started)
                self.assertEqual(body["proof"],hmac.new(b"fixture",("realtime\0"+token).encode(),hashlib.sha256).hexdigest())
                return {"status":"started","id":"12345678-1234-1234-1234-123456789abc"}
            return {"status":"accepted"}
        result=await HostedRealtime("https://example.test",token,"fixture",request=request).run(capture,None,None,None)
        self.assertEqual(result,"test final")
        self.assertEqual(calls[-1][1]["final"],"test final")
        self.assertEqual(calls[0][0],"start")
    async def test_denial_does_not_open_provider(self):
        capture=Capture()
        with self.assertRaises(RuntimeError):
            await HostedRealtime("https://example.test","a"*64,"fixture",request=lambda *_:{"status":"quota"}).run(capture,None,None,None)
        self.assertFalse(capture.started)
    async def test_revocation_interrupts(self):
        class Slow(Capture):
            async def run(self,*_):
                self.started=True
                await asyncio.sleep(10)
        capture=Slow()
        def request(path,body):
            return {"status":"started","id":"12345678-1234-1234-1234-123456789abc"} if path=="start" else {"status":"stop"}
        with self.assertRaises(RuntimeError):
            await HostedRealtime("https://example.test","a"*64,"fixture",request=request).run(capture,None,None,None)
        self.assertTrue(capture.cancelled)
    def test_zip_fixture(self):
        from PIL import Image
        images=[Image.new("RGB",(40,30),"white"),Image.new("RGB",(40,30),"black")]
        data=package_pages(images)
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            self.assertEqual(archive.namelist(),["page-01.jpg","page-02.jpg"])
            self.assertTrue(all(archive.read(f).startswith(b"\xff\xd8") for f in archive.namelist()))
        with self.assertRaises(ValueError):package_pages([])
