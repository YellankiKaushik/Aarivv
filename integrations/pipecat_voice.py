"""Finite Pipecat frame pipeline with Aariv's quota-controlled Sarvam routes.

Processes one operator-selected file only, not an always-listening service.
Pipecat Worker API (>=1.14): runtime verification requires installed package.
"""
import argparse
import asyncio
from aariv_bridge import LANGS, make_aariv, load_wav, voice_review
from pipecat.frames.frames import EndFrame, TextFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.worker import PipelineWorker
from pipecat.processors.frame_processor import FrameProcessor
from pipecat.workers.runner import WorkerRunner


class ReviewProcessor(FrameProcessor):
    def __init__(self, client, audio, lang, spoken):
        super().__init__()
        self.client, self.audio, self.lang, self.spoken = client, audio, lang, spoken
        self.result = self.failure = None
        self.started = False

    async def process_frame(self, frame, direction):
        await super().process_frame(frame, direction)
        if isinstance(frame, TextFrame) and frame.text == "approved-one-turn" and not self.started:
            self.started = True
            try:
                self.result = await asyncio.to_thread(voice_review, self.client, self.audio, self.lang, spoken=self.spoken)
            except Exception as exc:
                self.failure = exc
        await self.push_frame(frame, direction)


async def run(args):
    audio = load_wav(args.wav)
    processor = ReviewProcessor(make_aariv(args.port, args.confirm_paid), audio, args.lang, args.speak)
    worker = PipelineWorker(Pipeline([processor]))
    runner = WorkerRunner(handle_sigint=True)
    await runner.add_workers(worker)

    @worker.event_handler("on_pipeline_started")
    async def started(_worker, _frame):
        await worker.queue_frames([TextFrame("approved-one-turn"), EndFrame()])

    await asyncio.wait_for(runner.run(), timeout=150)
    if processor.failure:
        raise processor.failure
    if not processor.result:
        raise RuntimeError("Pipecat finished without producing a bundle")
    print(f"Private review bundle saved: {processor.result}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("wav")
    p.add_argument("--lang", choices=sorted(LANGS), default="en-IN")
    p.add_argument("--port", type=int, default=4173)
    p.add_argument("--confirm-paid", action="store_true")
    p.add_argument("--speak", action="store_true")
    asyncio.run(run(p.parse_args()))
