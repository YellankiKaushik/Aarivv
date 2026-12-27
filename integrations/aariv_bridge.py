"""A one-turn loopback client; no Sarvam credentials or direct paid API access."""
import base64
import datetime as dt
import http.client
import io
import json
import os
import uuid
import wave
from pathlib import Path
from urllib.parse import urlsplit

LANGS = {"en-IN", "hi-IN", "te-IN"}
PRIVATE = Path(__file__).resolve().parents[1] / ".aariv-data" / "transport"


def wav_bytes(pcm: bytes, rate=16000):
    if rate != 16000 or not 0 < len(pcm) <= 16000 * 2 * 29 or len(pcm) % 2:
        raise ValueError("Expected at most 29 seconds of mono 16 kHz PCM16")
    with io.BytesIO() as out:
        with wave.open(out, "wb") as f:
            f.setparams((1, 2, rate, 0, "NONE", "not compressed"))
            f.writeframes(pcm)
        return out.getvalue()


def load_wav(path):
    path = Path(path)
    if path.suffix.lower() != ".wav" or path.stat().st_size > 2_000_000:
        raise ValueError("Select an authorized WAV up to 2 MB")
    with wave.open(str(path), "rb") as f:
        if (f.getnchannels(), f.getsampwidth(), f.getframerate()) != (1, 2, 16000):
            raise ValueError("Expected mono 16 kHz PCM16 WAV")
        if not 0 < f.getnframes() <= 16000 * 29:
            raise ValueError("Expected a WAV up to 29 seconds")
        return wav_bytes(f.readframes(f.getnframes()))


class LocalAariv:
    def __init__(self, port=4173, approved=False):
        if not approved or not 1 <= int(port) <= 65535:
            raise ValueError("Explicit operator consent and local port required")
        self.port = int(port)
        self.headers = {"Origin": f"http://127.0.0.1:{self.port}"}
        result, cookie = self._request("GET", "/api/session")
        if result.get("provider", {}).get("mode") != "controlled-live":
            raise RuntimeError("Aariv live gate is closed")
        self.headers.update({"Cookie": cookie.split(";", 1)[0], "X-Aariv-Csrf": result["csrf"], "Content-Type": "application/json"})

    def _request(self, method, route, payload=None):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=45)
        try:
            connection.request(method, route, body=json.dumps(payload).encode("utf-8") if payload is not None else None, headers=self.headers)
            response = connection.getresponse()
            raw = response.read(12_000_001)
            if len(raw) > 12_000_000:
                raise RuntimeError("Oversized local response")
            result = json.loads(raw)
            if response.status != 200 or result.get("ok") is not True:
                raise RuntimeError(f"Aariv rejected request (HTTP {response.status}); no retry")
            return result, response.getheader("Set-Cookie", "")
        finally:
            connection.close()

    def call(self, route, data):
        if route not in {"/api/capture/transcribe", "/api/plan/extract", "/api/speech/synthesize"}:
            raise ValueError("Only bounded capture/review/speech routes allowed")
        result, _ = self._request("POST", route, {**data, "consent": True, "requestId": str(uuid.uuid4())})
        return result["data"]


class CloudAariv:
    """One-turn production capability, not an account cookie or Sarvam key.

    An authenticated Aariv user explicitly arms the grant in Capture. The
    cloud database consumes each ordered step and reserves the paid candidate.
    """
    routes = {"/api/capture/transcribe": "/api/worker/transcribe",
              "/api/plan/extract": "/api/worker/extract",
              "/api/speech/synthesize": "/api/worker/speak"}

    def __init__(self, url, token, approved):
        u = urlsplit(url)
        if (not approved or u.scheme != "https" or not u.hostname or u.username or u.password or u.port
                or u.path not in ("", "/") or u.query or u.fragment or len(token) != 64
                or any(c not in "0123456789abcdef" for c in token)):
            raise ValueError("Use a valid HTTPS Aariv origin and explicit short-lived worker grant")
        self.host, self.token = u.hostname, token

    def call(self, route, data):
        if route not in self.routes:
            raise ValueError("Only bounded capture/review/speech routes allowed")
        connection = http.client.HTTPSConnection(self.host, timeout=65)
        try:
            payload = {**data, "consent": True, "requestId": str(uuid.uuid4())}
            connection.request("POST", self.routes[route], body=json.dumps(payload).encode("utf-8"),
                               headers={"Authorization": "Bearer " + self.token, "Content-Type": "application/json"})
            response = connection.getresponse()
            raw = response.read(4_500_001)
            if len(raw) > 4_500_000:
                raise RuntimeError("Oversized worker response")
            result = json.loads(raw)
            if response.status != 200 or result.get("ok") is not True:
                raise RuntimeError(f"Aariv rejected worker request (HTTP {response.status}); no retry")
            return result["data"]
        finally:
            connection.close()


def make_aariv(port, approved):
    url = os.environ.get("AARIV_WORKER_URL", "")
    token = os.environ.get("AARIV_WORKER_TOKEN", "")
    if url or token:
        return CloudAariv(url, token, approved)
    return LocalAariv(port, approved)


def _not_canceled(cancel):
    if cancel is not None and cancel.is_set():
        raise RuntimeError("Capture canceled; no further provider request")


def voice_review(client, wav, lang, *, spoken=False, cancel=None):
    if lang not in LANGS:
        raise ValueError("Unsupported language")
    _not_canceled(cancel)
    stt = client.call("/api/capture/transcribe", {"audio": base64.b64encode(wav).decode("ascii"), "lang": lang})
    return transcript_review(client, stt["transcript"], lang, spoken=spoken, cancel=cancel)


def transcript_review(client, transcript, lang, *, spoken=False, origin="voice", cancel=None):
    if origin not in {"voice", "browser"} or lang not in LANGS or not isinstance(transcript, str) or not 0 < len(transcript) <= 12000:
        raise ValueError("Invalid transcript")
    _not_canceled(cancel)
    day = dt.datetime.now(dt.timezone(dt.timedelta(hours=5, minutes=30))).date().isoformat()
    proposal = client.call("/api/plan/extract", {"raw": transcript, "lang": lang, "day": day})
    _not_canceled(cancel)
    tasks = proposal["tasks"]
    if not tasks or len(tasks) > 25:
        raise ValueError("No bounded reviewable tasks returned")
    indices = {t["id"]: i for i, t in enumerate(tasks)}
    rows = [{"title": t["title"], "source": t["source"], "duration": t["duration"], "due": t["due"], "priority": t["priority"], "dependsOn": [indices[x] for x in t["dependsOn"]]} for t in tasks]
    if any(not x["source"] or x["source"] not in transcript for x in rows):
        raise ValueError("Provider evidence mismatch")
    PRIVATE.mkdir(parents=True, exist_ok=True)
    base = PRIVATE / f"review-{uuid.uuid4()}"
    bundle = base.with_suffix(".json")
    with bundle.open("x", encoding="utf-8") as f:
        json.dump({"format": "aariv-voice-v1", "origin": origin, "transcript": transcript, "tasks": rows}, f, ensure_ascii=False, indent=2)
    if spoken:
        _not_canceled(cancel)
        phrases = {"en-IN": "Your draft is ready. Review it before approving.", "hi-IN": "आपका मसौदा तैयार है। स्वीकार करने से पहले जाँचें।", "te-IN": "మీ ముసాయిదా సిద్ధంగా ఉంది. ఆమోదించే ముందు పరిశీలించండి."}
        reply = client.call("/api/speech/synthesize", {"raw": phrases[lang], "lang": lang})
        with base.with_suffix(".wav").open("xb") as f:
            f.write(base64.b64decode(reply["audio"], validate=True))
    return bundle


def main():
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("wav")
    p.add_argument("--lang", choices=sorted(LANGS), default="en-IN")
    p.add_argument("--port", type=int, default=4173)
    p.add_argument("--confirm-paid", action="store_true")
    p.add_argument("--speak", action="store_true")
    args = p.parse_args()
    audio = load_wav(args.wav)
    result = voice_review(LocalAariv(args.port, args.confirm_paid), audio, args.lang, spoken=args.speak)
    print(f"Private review bundle saved: {result}. Import it in Capture; no tasks committed.")


if __name__ == "__main__":
    main()
