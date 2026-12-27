"""Managed voice SDK contract test with injected factory; no import/paid call."""
import asyncio
import datetime
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from managed_voice import config, reserve, run_one


class ManagedVoiceTests(unittest.TestCase):
    def test_authorization_and_persistent_reservation(self):
        env = dict(VOICE_AGENTS_ENABLED="true", VOICE_AGENTS_SESSION_ENABLED="true", VOICE_AGENTS_SESSION_BALANCE_CONFIRMED="true", VOICE_AGENTS_API_KEY="fixture", VOICE_AGENTS_ORG_ID="org", VOICE_AGENTS_WORKSPACE_ID="workspace", VOICE_AGENTS_APP_ID="app", VOICE_AGENTS_APP_VERSION="1")
        with self.assertRaises(ValueError):
            config(env, True, False)
        with self.assertRaises(ValueError):
            config({**env, "VOICE_AGENTS_APP_VERSION": "latest"}, True, True)
        self.assertEqual(config(env, True, True)["VOICE_AGENTS_APP_ID"], "app")
        with tempfile.TemporaryDirectory() as d:
            now = datetime.datetime(2026, 12, 27, tzinfo=datetime.timezone.utc)
            path = reserve(Path(d), now)
            self.assertTrue(path.exists())
            with self.assertRaises(FileExistsError):
                reserve(Path(d), now)

    def test_one_bounded_session_with_user_and_bot_transcript_and_cleanup(self):
        calls = []
        class Agent:
            def __init__(self, callback):
                self.callback = callback
            async def start(self):
                calls.append("start")
            async def wait_for_connect(self, timeout):
                calls.append("connected")
                await self.callback(SimpleNamespace(role="user", content="Read notes"))
                await self.callback(SimpleNamespace(role="bot", content="Start with one chapter"))
            def is_connected(self):
                return True
            def get_interaction_id(self):
                return "fixture-interaction"
            async def send_audio(self, data):
                self.assert_bounded(data)
            def assert_bounded(self, data):
                if len(data) > 640:
                    raise AssertionError("oversized frame")
                calls.append("audio")
            async def stop(self):
                calls.append("stop")
        async def no_sleep(_):
            pass
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(ValueError):
                asyncio.run(run_one({}, bytes(640), lambda _, cb: Agent(cb), Path(d) / "review.json", pause=no_sleep))
            result = asyncio.run(run_one({}, bytes(32000), lambda _, cb: Agent(cb), Path(d) / "review.json", pause=no_sleep))
            self.assertEqual(result["interactionId"], "fixture-interaction")
            self.assertEqual(result["transcripts"][0]["content"], "Read notes")
            self.assertEqual(calls.count("start"), 1)
            self.assertEqual(calls.count("audio"), 75)
            self.assertEqual(calls[-1], "stop")
            class UncertainAgent(Agent):
                async def stop(self):
                    raise RuntimeError("uncertain")
            failed_output = Path(d) / "uncertain.json"
            with self.assertRaisesRegex(RuntimeError, "cleanup uncertain"):
                asyncio.run(run_one({}, bytes(32000), lambda _, cb: UncertainAgent(cb), failed_output, pause=no_sleep))
            self.assertFalse(failed_output.exists())


if __name__ == "__main__":
    unittest.main()
