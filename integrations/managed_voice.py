"""Operator-only bounded managed Voice Agents session, separate from the model API.

Requires an owner-reviewed committed sandbox agent with NO tools/hooks or
telephony. Never used by build/startup/health or exposed to the browser.
The SDK is loaded only after explicit confirmation and a durable daily reserve.
"""
import argparse
import asyncio
import datetime as dt
import io
import json
import os
import re
import uuid
import wave
from pathlib import Path
from aariv_bridge import PRIVATE, load_wav


def config(env, approved, no_tools):
    required = ["VOICE_AGENTS_API_KEY", "VOICE_AGENTS_ORG_ID", "VOICE_AGENTS_WORKSPACE_ID", "VOICE_AGENTS_APP_ID", "VOICE_AGENTS_APP_VERSION"]
    if not approved or not no_tools or env.get("VOICE_AGENTS_ENABLED") != "true" or env.get("VOICE_AGENTS_SESSION_ENABLED") != "true" or env.get("VOICE_AGENTS_SESSION_BALANCE_CONFIRMED") != "true" or not all(env.get(k) for k in required):
        raise ValueError("Private managed workspace access, separate balance/enable flags, exact app/version and operator no-tools approval required")
    if not all(re.fullmatch(r"[a-zA-Z0-9_-]{1,100}", env[k]) for k in required[1:-1]) or not re.fullmatch(r"[1-9][0-9]{0,8}", env[required[-1]]):
        raise ValueError("Invalid app, scope or pinned version")
    return {k: env[k] for k in required}


def reserve(directory, now=None):
    """Count a candidate even when the connection outcome is unknown."""
    day = (now or dt.datetime.now(dt.timezone.utc)).astimezone(dt.timezone(dt.timedelta(hours=5, minutes=30))).date().isoformat()
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / f"managed-voice-{day}.reservation"
    with path.open("x", encoding="utf-8") as f:
        f.write(json.dumps({"day": day, "status": "reserved", "max_sessions": 1}))
    return path


def load_pcm(path):
    wav = load_wav(path)
    with wave.open(io.BytesIO(wav), "rb") as f:
        if not 16000 <= f.getnframes() <= 16000 * 5:
            raise ValueError("Choose a synthetic or consented clip of 1-5 seconds")
        return f.readframes(f.getnframes())


async def run_one(settings, pcm, factory, output, pause=asyncio.sleep):
    if not isinstance(pcm, bytes) or not 16000 * 2 <= len(pcm) <= 16000 * 2 * 5 or len(pcm) % 2:
        raise ValueError("Expected bounded PCM16 mono")
    transcripts, interaction, cleanup_failed = [], None, False

    async def on_transcript(msg):
        content = getattr(msg, "content", None)
        role = str(getattr(msg, "role", "")).lower().split(".")[-1]
        if role in {"user", "bot"} and isinstance(content, str) and content.strip() and len(content) <= 4000 and sum(len(x["content"]) for x in transcripts) + len(content) <= 12000:
            transcripts.append({"role": role, "content": content})

    agent = factory(settings, on_transcript)
    try:
        async with asyncio.timeout(18):
            await agent.start()
            await agent.wait_for_connect(timeout=5.0)
            if not agent.is_connected():
                raise RuntimeError("Managed interaction failed to connect")
            candidate = agent.get_interaction_id()
            if not isinstance(candidate, str) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,120}", candidate):
                raise RuntimeError("No valid managed interaction receipt")
            interaction = candidate
            for start in range(0, len(pcm), 640):
                if not agent.is_connected():
                    break
                await agent.send_audio(pcm[start:start+640])
                await pause(.02)
            # Small bounded silence and response window, no reconnect or new turn.
            for _ in range(25):
                if not agent.is_connected():
                    break
                await agent.send_audio(bytes(640))
                await pause(.02)
            await pause(3)
    finally:
        try:
            await asyncio.wait_for(agent.stop(), timeout=3)
        except Exception:
            cleanup_failed = True
    if cleanup_failed:
        raise RuntimeError("Managed interaction cleanup uncertain; inspect provider history, do not retry")
    if not interaction or not any(x["role"] == "user" for x in transcripts):
        raise RuntimeError("No usable managed user transcript; review reservation, do not retry")
    artifact = {"format": "aariv-managed-transcript-v1", "interactionId": interaction, "transcripts": transcripts, "warning": "Review user utterances before drafting; agent output is advice only."}
    with output.open("x", encoding="utf-8") as f:
        json.dump(artifact, f, ensure_ascii=False)
    return artifact


def sdk_factory(settings, callback):
    from pydantic import SecretStr
    from sarvam_conv_ai_sdk import AsyncSamvaadAgent, InteractionConfig, InteractionType
    from sarvam_conv_ai_sdk.messages.types import UserIdentifierType
    return AsyncSamvaadAgent(
        api_key=SecretStr(settings["VOICE_AGENTS_API_KEY"]),
        config=InteractionConfig(user_identifier_type=UserIdentifierType.CUSTOM,
                                 user_identifier="aariv-sandbox-" + uuid.uuid4().hex,
                                 org_id=settings["VOICE_AGENTS_ORG_ID"],
                                 workspace_id=settings["VOICE_AGENTS_WORKSPACE_ID"],
                                 app_id=settings["VOICE_AGENTS_APP_ID"],
                                 version=int(settings["VOICE_AGENTS_APP_VERSION"]),
                                 interaction_type=InteractionType.CALL,
                                 sample_rate=16000),
        transcript_callback=callback)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--file", required=True)
    p.add_argument("--confirm-paid", action="store_true")
    p.add_argument("--confirm-no-tools", action="store_true")
    args = p.parse_args()
    settings = config(os.environ, args.confirm_paid, args.confirm_no_tools)
    pcm = load_pcm(args.file)
    # Verify import before reservation, no API dispatch during import.
    import sarvam_conv_ai_sdk
    del sarvam_conv_ai_sdk
    reserve(PRIVATE)
    output = PRIVATE / ("managed-" + uuid.uuid4().hex + ".json")
    asyncio.run(run_one(settings, pcm, sdk_factory, output))
    print("Managed session returned private reviewed transcript artifact; inspect it before importing.")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        # Do not emit SDK response bodies, secret values or user transcript.
        raise SystemExit("Managed voice verification refused or failed; no retry. Inspect configuration and provider history privately.")
