import asyncio
import unittest
from contextlib import asynccontextmanager
from types import SimpleNamespace
from realtime_capture import RealtimeCapture

class RealtimeTests(unittest.TestCase):
    def test_actual_partial_final_contract_and_single_end(self):
        async def scenario():
            log=[];events=asyncio.Queue();reports=[]
            class Ws:
                async def send_realtime_audio_input(self,data):
                    log.append('audio');await events.put(SimpleNamespace(event='transcript.partial',utterance_idx=0,text='Read'))
                async def send_realtime_end(self,_):
                    log.append('end');await events.put(SimpleNamespace(event='transcript.final',utterance_idx=0,text='Read notes'));await events.put(SimpleNamespace(event='session.end'))
                def __aiter__(self):return self
                async def __anext__(self):return await events.get()
            @asynccontextmanager
            async def connect():
                log.append('connect');yield Ws();log.append('close')
            c=RealtimeCapture(1,'en-IN',status=reports.append);c.push(bytes(16000));c.push(bytes(16000));r=await c.run(connect,SimpleNamespace,SimpleNamespace)
            self.assertEqual(r,'Read notes');self.assertEqual(log,['connect','audio','audio','end','close']);self.assertTrue(any(r['partial']=='Read' for r in reports));self.assertEqual(reports[-1]['status'],'ready');self.assertEqual(reports[-1]['final'],'Read notes')
        asyncio.run(scenario())
    def test_cancel_and_connection_loss_never_produce_final(self):
        async def scenario():
            reports=[];c=RealtimeCapture(1,'te-IN',status=reports.append)
            class Ws:
                async def send_realtime_audio_input(self,data):pass
                async def send_realtime_end(self,_):pass
                def __aiter__(self):return self
                async def __anext__(self):raise StopAsyncIteration
            @asynccontextmanager
            async def connect():yield Ws()
            c.push(bytes(32000))
            with self.assertRaises(RuntimeError):await c.run(connect,SimpleNamespace,SimpleNamespace)
            self.assertEqual(reports[-1]['status'],'failed');self.assertFalse(reports[-1]['final'])
            c=RealtimeCapture(1,'hi-IN',status=reports.append);c.push(bytes(1));self.assertTrue(c.cancelled);self.assertTrue(c.queue.empty());self.assertEqual(reports[-1]['status'],'cancelled')
            def must_not_connect():raise AssertionError('cancelled capture attempted connection')
            self.assertIsNone(await c.run(must_not_connect,SimpleNamespace,SimpleNamespace))
        asyncio.run(scenario())

if __name__=='__main__':unittest.main()
