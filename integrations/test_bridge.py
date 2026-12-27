"""Standard-library local HTTP fixture and bundle tests; no live providers."""
import json
import socket
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch
import aariv_bridge as b
from browser_review import approved_url, public_addresses, RestrictedProxy, assert_isolated


class Handler(BaseHTTPRequestHandler):
    requests = []
    def log_message(self, *args):
        pass
    def send(self, status, result, cookie=False):
        payload = json.dumps(result).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        if cookie:
            self.send_header("Set-Cookie", "aariv=fixture; HttpOnly; SameSite=Strict")
        self.end_headers()
        self.wfile.write(payload)
    def do_GET(self):
        self.send(200, {"ok": True, "csrf": "local-fixture", "provider": {"mode": "controlled-live"}}, True)
    def do_POST(self):
        payload = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Handler.requests.append((self.path, payload, self.headers))
        if self.headers.get("X-Aariv-Csrf") != "local-fixture" or self.headers.get("Cookie") != "aariv=fixture" or not payload.get("consent"):
            return self.send(403, {"ok": False})
        if self.path == "/api/capture/transcribe":
            data = {"transcript": "Read notes. Submit after reading."}
        elif self.path == "/api/plan/extract":
            data = {"tasks": [{"id": "a", "title": "Read", "source": "Read notes", "duration": 10, "due": None, "priority": 2, "dependsOn": []}, {"id": "b", "title": "Submit", "source": "Submit after reading", "duration": 5, "due": None, "priority": 2, "dependsOn": ["a"]}]}
        else:
            return self.send(404, {"ok": False})
        self.send(200, {"ok": True, "data": data})


class BridgeTests(unittest.TestCase):
    def test_local_http_review_and_limits(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        t = threading.Thread(target=server.serve_forever, daemon=True)
        t.start()
        Handler.requests.clear()
        try:
            with tempfile.TemporaryDirectory() as d, patch.object(b, "PRIVATE", Path(d)):
                with self.assertRaises(ValueError):
                    b.LocalAariv(server.server_port, False)
                client = b.LocalAariv(server.server_port, True)
                artifact = b.voice_review(client, b.wav_bytes(bytes(32000)), "en-IN")
                bundle = json.loads(artifact.read_text(encoding="utf-8"))
                self.assertEqual(bundle["format"], "aariv-voice-v1")
                self.assertEqual(bundle["tasks"][1]["dependsOn"], [0])
                self.assertEqual(len(Handler.requests), 2)
                self.assertEqual(len({p["requestId"] for _, p, _ in Handler.requests}), 2)
                self.assertTrue(all(headers.get("api-subscription-key") is None for _, _, headers in Handler.requests))
                with self.assertRaises(ValueError):
                    client.call("/api/integrations/commit", {})
        finally:
            server.shutdown(); server.server_close(); t.join(timeout=2)

    def test_wav_invalid_and_browser_url(self):
        self.assertRaises(ValueError, b.wav_bytes, b"bad")
        self.assertRaises(ValueError, b.wav_bytes, bytes(16000*2*30))
        self.assertEqual(approved_url("https://docs.sarvam.ai/api"), "https://docs.sarvam.ai/api")
        for url in ["http://example.com", "https://127.0.0.1", "https://example.com@evil.test", "https://example.com/?key=secret", "https://example.com:444"]:
            with self.assertRaises(ValueError):
                approved_url(url)

    def test_cancel_after_stt_prevents_extraction(self):
        stop = threading.Event()
        calls = []
        class Client:
            def call(self, path, payload):
                calls.append(path)
                stop.set()
                return {"transcript": "Do not continue."}
        with self.assertRaisesRegex(RuntimeError, "canceled"):
            b.voice_review(Client(), b.wav_bytes(bytes(32000)), "en-IN", cancel=stop)
        self.assertEqual(calls, ["/api/capture/transcribe"])

    def test_browser_requires_isolated_nonroot_container_and_no_default_route(self):
        with patch('browser_review.platform.system',return_value='Windows'),patch('browser_review.socket.create_connection') as dial:
            with self.assertRaises(RuntimeError):assert_isolated()
            dial.assert_not_called()
        with patch('browser_review.platform.system',return_value='Linux'),patch('browser_review.os.geteuid',return_value=10001,create=True),patch('browser_review.Path.read_text',return_value='Iface Destination Gateway\neth0 00000000 00000000\n'),patch('browser_review.socket.create_connection') as dial:
            with self.assertRaises(RuntimeError):assert_isolated()
            dial.assert_not_called()

    def test_browser_proxy_rejects_private_addresses_and_unapproved_tunnels(self):
        with patch("browser_review.socket.getaddrinfo", return_value=[(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 443))]):
            with self.assertRaises(ValueError):
                public_addresses("example.com")
        with self.assertRaises(ValueError):
            RestrictedProxy("example.com",["127.0.0.1"])
        with RestrictedProxy("example.com", ["93.184.216.34"]) as proxy:
            thread = threading.Thread(target=proxy.serve_forever, daemon=True)
            thread.start()
            try:
                for target in ["127.0.0.1:443", "example.com:444", "evil.example:443"]:
                    with socket.create_connection(proxy.server_address, timeout=2) as conn:
                        conn.sendall(f"CONNECT {target} HTTP/1.1\r\nHost: {target}\r\n\r\n".encode())
                        self.assertIn(b"403 Forbidden", conn.recv(1024))
            finally:
                proxy.shutdown()
                thread.join(timeout=2)


if __name__ == "__main__":
    unittest.main()
