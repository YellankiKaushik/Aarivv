"""One-use local Pipecat WebRTC capture -> Saaras/105B -> review bundle.

The development runner must remain on localhost (default 7860), not hosted.
One explicit arm expires in four minutes. A disconnect stops subsequent calls;
an in-flight provider request can still complete and remains reserved.
"""
import asyncio
import json
import threading
import time
import wave
from aariv_bridge import LANGS, PRIVATE, make_aariv, voice_review, wav_bytes
from realtime_capture import RealtimeCapture, configure_realtime, private_status
from pipecat.frames.frames import InputAudioRawFrame, OutputAudioRawFrame, EndFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.worker import PipelineWorker
from pipecat.processors.frame_processor import FrameProcessor
from pipecat.runner.types import SmallWebRTCRunnerArguments
from pipecat.runner.utils import create_transport
from pipecat.transports.base_transport import TransportParams
from pipecat.workers.runner import WorkerRunner

ARM = PRIVATE / "pipecat-arm.json"


def consume_arm():
    cfg = json.loads(ARM.read_text(encoding="utf-8-sig"))
    if (cfg.get("lang") not in LANGS or not 1 <= cfg.get("seconds", 0) <= 20
            or not time.time() <= cfg.get("expires", 0) <= time.time() + 300):
        raise ValueError("No valid local capture authorization")
    ARM.unlink()
    return cfg


class Capture(FrameProcessor):
    def __init__(self, cfg, client):
        super().__init__()
        self.cfg, self.client = cfg, client
        self.pcm = bytearray()
        self.armed = False
        self.spent = False
        self.cancelled = threading.Event()
        self.finish = None
        self.processing = None
        self.realtime = RealtimeCapture(cfg['seconds'],cfg['lang'],status=(lambda _:None) if cfg.get('hosted_grant') else private_status) if cfg.get('realtime') else None

    async def process_frame(self, frame, direction):
        await super().process_frame(frame, direction)
        if isinstance(frame, InputAudioRawFrame):
            if self.armed and not self.spent and not self.cancelled.is_set():
                if frame.sample_rate != 16000 or frame.num_channels != 1:
                    self.cancelled.set()
                    if self.realtime:self.realtime.cancel()
                    await self.finish(None)
                    return
                if self.realtime:
                    self.realtime.push(bytes(frame.audio))
                    if self.processing is None and not self.realtime.cancelled:
                        self.processing=asyncio.create_task(self.stream_turn())
                    return
                cap = 32000 * self.cfg["seconds"]
                self.pcm.extend(frame.audio[:cap - len(self.pcm)])
                if len(self.pcm) == cap:
                    self.spent = True
                    self.processing = asyncio.create_task(self.process_turn())
            return  # raw user audio is never echoed or sent to transport output
        await self.push_frame(frame, direction)

    async def stream_turn(self):
        try:
            await configure_realtime(self.realtime,self.cfg.get('hosted_grant'))
        except Exception:
            self.realtime.report('failed')
        finally:
            self.spent = True
            await self.finish(None)

    async def process_turn(self):
        try:
            bundle = await asyncio.to_thread(voice_review, self.client, wav_bytes(bytes(self.pcm)), self.cfg["lang"], spoken=bool(self.cfg.get("speak")), cancel=self.cancelled)
            self.pcm.clear()
            if not self.cancelled.is_set():
                print(f"Private proposal ready: {bundle}")
                await self.finish(bundle)
        except Exception:
            self.pcm.clear()
            print("Bounded Pipecat turn failed; inspect Aariv diagnostics. No retry.")
            if not self.cancelled.is_set():
                await self.finish(None)


async def bot(runner_args):
    if not isinstance(runner_args, SmallWebRTCRunnerArguments):
        return  # do not create external rooms, telephony or Daily connections
    try:
        cfg = consume_arm()
        client = None if cfg.get("realtime") else make_aariv(cfg.get("port", 4173), True)
    except Exception:
        print("Pipecat refused: no valid local arm or live gate.")
        return
    transport = await create_transport(runner_args, {"webrtc": lambda: TransportParams(audio_in_enabled=True, audio_out_enabled=bool(cfg.get("speak")), audio_in_sample_rate=16000, audio_in_channels=1)})
    await run_capture(transport,cfg,client,runner_args.handle_sigint)


async def run_capture(transport,cfg,client=None,handle_sigint=False):
    """The same real Pipecat pipeline is used by the signed embedded gateway."""
    capture = Capture(cfg, client)
    worker = PipelineWorker(Pipeline([transport.input(), capture, transport.output()]))
    runner = WorkerRunner(handle_sigint=handle_sigint)
    await runner.add_workers(worker)

    async def finish(bundle):
        frames = []
        if bundle and cfg.get("speak") and bundle.with_suffix(".wav").exists() and not capture.cancelled.is_set():
            with wave.open(str(bundle.with_suffix(".wav")), "rb") as audio:
                if audio.getsampwidth() == 2 and audio.getnframes() <= 48000*15:
                    frames.append(OutputAudioRawFrame(audio=audio.readframes(audio.getnframes()), sample_rate=audio.getframerate(), num_channels=audio.getnchannels()))
        await worker.queue_frames([*frames, EndFrame()])

    capture.finish = finish

    @transport.event_handler("on_client_connected")
    async def on_connected(_transport, _client):
        if capture.armed:
            capture.cancelled.set()
            if capture.realtime and not capture.realtime.session_end:capture.realtime.cancel()
            await runner.cancel()
        else:
            capture.armed = True
            # Do not open the provider socket until a validated audio frame arrives.

    @transport.event_handler("on_client_disconnected")
    async def on_disconnected(_transport, _client):
        capture.cancelled.set()
        if capture.realtime and not capture.realtime.session_end:capture.realtime.cancel()
        await runner.cancel()

    try:
        await asyncio.wait_for(runner.run(), timeout=50 if cfg.get('hosted_grant') else 150)
    finally:
        capture.cancelled.set()
        capture.pcm.clear()
        if capture.realtime and not capture.realtime.session_end:capture.realtime.cancel()
        if capture.realtime and capture.processing and not capture.processing.done():
            capture.processing.cancel()
            await asyncio.gather(capture.processing,return_exceptions=True)


if __name__ == "__main__":
    # Official runner defaults to localhost. Restrict command line to exactly
    # the documented local WebRTC transport and reject arbitrary bind options.
    import sys
    if sys.argv[1:] not in (["--transport", "webrtc"], ["-t", "webrtc"]):
        raise SystemExit("Run only: python pipecat_webrtc.py --transport webrtc")
    from pipecat.runner.run import main
    main()
