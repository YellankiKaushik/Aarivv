"""Opt-in LiveKit Agents audio room -> one bounded Saaras/105B review.

Only an exactly named, private, authorized test room and participant can be
captured. Output is a local review bundle; no messages or room audio are sent.
Runtime/room verification requires the actual SDK, credentials and consent.
"""
import asyncio
import json
import os
import threading
import time
from pathlib import Path
from dotenv import dotenv_values
from livekit import agents, rtc
from aariv_bridge import LANGS, PRIVATE, make_aariv, voice_review, wav_bytes
from realtime_capture import RealtimeCapture, configure_realtime, private_status

# Read only the selected LiveKit entries from the consolidated local file.
# Do not export any other credentials into the agent environment.
for name, value in dotenv_values(Path(__file__).resolve().parents[1] / ".env", interpolate=False).items():
    if name in {"LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"} and value:
        os.environ.setdefault(name, value)

server = agents.AgentServer()
ARM = PRIVATE / "livekit-arm.json"


def consume_arm(room_name):
    """Atomic one-use claim; never execute more than one job per arming."""
    cfg = json.loads(ARM.read_text(encoding="utf-8-sig"))
    if (cfg.get("room") != room_name or cfg.get("lang") not in LANGS or not cfg.get("participant")
            or not 1 <= cfg.get("seconds", 0) <= 20 or not time.time() <= cfg.get("expires", 0) <= time.time() + 300):
        raise ValueError("No valid private test-room authorization")
    ARM.unlink()  # second claimant fails; config must be deliberately rearmed
    return cfg


@server.rtc_session(agent_name="aariv-reviewed-capture")
async def entrypoint(ctx: agents.JobContext):
    try:
        cfg = consume_arm(ctx.job.room.name)
        client = None if cfg.get("realtime") else make_aariv(cfg.get("port", 4173), approved=True)
    except Exception:
        ctx.shutdown(reason="No approved bounded capture authorization")
        return
    done = asyncio.get_running_loop().create_future()
    capture = None
    realtime = RealtimeCapture(cfg['seconds'],cfg['lang'],status=private_status) if cfg.get('realtime') else None
    stream_task = None
    canceled = threading.Event()

    async def collect(track):
        stream = rtc.AudioStream(track, sample_rate=16000, num_channels=1)
        pcm = bytearray()
        cap = 16000 * 2 * cfg["seconds"]
        try:
            async with asyncio.timeout(cfg["seconds"] + 4):
                async for event in stream:
                    if realtime:
                        realtime.push(bytes(event.frame.data))
                        if realtime.ended:
                            if not done.done():done.set_result(None)
                            return
                        continue
                    pcm.extend(bytes(event.frame.data)[:cap-len(pcm)])
                    if len(pcm) >= cap:
                        if not done.done():
                            done.set_result(wav_bytes(bytes(pcm)))
                        return
        except TimeoutError:
            pass
        finally:
            await stream.aclose()
            if not done.done():
                done.set_exception(RuntimeError("No complete approved capture"))

    @ctx.room.on("track_subscribed")
    def on_track(track, _publication, participant):
        nonlocal capture
        if participant.identity != cfg["participant"]:
            canceled.set()
            if realtime and not realtime.session_end:realtime.cancel()
            if not done.done():
                done.set_exception(RuntimeError("Unexpected participant"))
            return
        if track.kind == rtc.TrackKind.KIND_AUDIO and capture is None and not done.done():
            capture = asyncio.create_task(collect(track))

    @ctx.room.on("participant_connected")
    def on_participant(participant):
        if participant.identity != cfg["participant"]:
            canceled.set()
            if realtime and not realtime.session_end:realtime.cancel()
            if not done.done():
                done.set_exception(RuntimeError("Additional participant; capture canceled"))

    @ctx.room.on("participant_disconnected")
    def on_disconnected(participant):
        if participant.identity == cfg["participant"]:
            canceled.set()
            if realtime and not realtime.session_end:realtime.cancel()
            if not done.done():
                done.set_exception(RuntimeError("Approved participant disconnected"))

    @ctx.room.on("reconnecting")
    def on_reconnecting():
        canceled.set()
        if realtime and not realtime.session_end:realtime.cancel()
        if not done.done():done.set_exception(RuntimeError("RTC disconnected; deliberate rearm required"))

    try:
        await ctx.connect(auto_subscribe=agents.AutoSubscribe.AUDIO_ONLY)
        if any(x.identity != cfg["participant"] for x in ctx.room.remote_participants.values()):
            raise RuntimeError("Unexpected participant in private room")
        if realtime:
            stream_task=asyncio.create_task(configure_realtime(realtime))
            finished,_=await asyncio.wait([stream_task,done],timeout=40,return_when=asyncio.FIRST_COMPLETED)
            if not finished:raise RuntimeError("Realtime session timed out")
            if done in finished:await done
            await stream_task
            return
        audio = await asyncio.wait_for(done, timeout=30)
        result = await asyncio.to_thread(voice_review, client, audio, cfg["lang"], spoken=bool(cfg.get("speak")), cancel=canceled)
        print(f"Private review bundle saved: {result}")
    finally:
        canceled.set()
        if realtime and not realtime.session_end:realtime.cancel()
        if stream_task and not stream_task.done():
            stream_task.cancel()
            await asyncio.gather(stream_task,return_exceptions=True)
        if capture and not capture.done():
            capture.cancel()
            await asyncio.gather(capture,return_exceptions=True)
        ctx.shutdown(reason="Bounded Aariv capture finished")


if __name__ == "__main__":
    cfg = dotenv_values(Path(__file__).resolve().parents[1] / ".env", interpolate=False)
    if os.environ.get("LIVEKIT_ENABLED", cfg.get("LIVEKIT_ENABLED")) != "true":
        raise SystemExit("LiveKit disabled until credentials are verified.")
    agents.cli.run_app(server)
