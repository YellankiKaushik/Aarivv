"""Browser Use CLI (1.0.9) -> reviewed snapshot -> Aariv 105B proposal.

No agent-generated browser code, clicks, logins, uploads, or form submissions.
Only operator-selected public documentation; a separate explicit step sends the
reviewed snapshot to Aariv's existing budget-limited extraction route.
"""
import argparse
import ipaddress
import json
import os
import platform
import select
import socket
import socketserver
import subprocess
import tempfile
import threading
import time
import uuid
from pathlib import Path
from urllib.parse import urlsplit
from aariv_bridge import LANGS, PRIVATE, make_aariv, transcript_review


def approved_url(value):
    if not isinstance(value,str) or len(value)>1000 or any(c.isspace() or ord(c)<32 for c in value):
        raise ValueError("Invalid approved URL")
    u = urlsplit(value)
    if u.scheme != "https" or u.netloc not in {"docs.sarvam.ai", "example.com"} or u.query or u.fragment:
        raise ValueError("Only HTTPS docs.sarvam.ai or example.com URLs without credentials, queries or fragments")
    return value


def public_addresses(host):
    """Reject mixed public/private answers rather than selecting a private IP."""
    addresses = sorted({row[4][0] for row in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)})
    if not addresses or any(not ipaddress.ip_address(addr).is_global for addr in addresses):
        raise ValueError("Approved host did not resolve exclusively to public addresses")
    return addresses


class RestrictedProxy(socketserver.ThreadingTCPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, host, addresses, bind=("127.0.0.1", 0)):
        if host not in {"docs.sarvam.ai", "example.com"} or not addresses or any(not ipaddress.ip_address(x).is_global for x in addresses):
            raise ValueError("Proxy requires the approved public origin and exclusively public addresses")
        self.allowed_host = host
        self.addresses = addresses
        super().__init__(bind, Tunnel)


class Tunnel(socketserver.StreamRequestHandler):
    # Only CONNECT to the exact approved HTTPS origin. No HTTP forwarding,
    # alternate port, private host, query, authentication or redirect host.
    def handle(self):
        self.connection.settimeout(8)
        try:
            line = self.rfile.readline(4097)
            if len(line) > 4096:
                return
            request = line.decode("ascii").strip().split()
            total = 0
            while True:
                header = self.rfile.readline(4097)
                total += len(header)
                if not header or total > 8192:
                    return
                if header == b"\r\n":
                    break
            if len(request) != 3 or request[0] != "CONNECT" or request[1] != self.server.allowed_host + ":443" or request[2] not in {"HTTP/1.0", "HTTP/1.1"}:
                self.wfile.write(b"HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n")
                return
            upstream = None
            for addr in self.server.addresses:
                try:
                    upstream = socket.create_connection((addr, 443), timeout=5)
                    break
                except OSError:
                    continue
            if upstream is None:
                self.wfile.write(b"HTTP/1.1 502 Bad Gateway\r\nContent-Length: 0\r\n\r\n")
                return
            with upstream:
                self.wfile.write(b"HTTP/1.1 200 Connection Established\r\n\r\n")
                self.wfile.flush()
                deadline, transferred = time.monotonic() + 45, 0
                while time.monotonic() < deadline and transferred < 8_000_000:
                    ready, _, _ = select.select([self.connection, upstream], [], [], 5)
                    if not ready:
                        continue
                    for src in ready:
                        data = src.recv(16384)
                        if not data:
                            return
                        transferred += len(data)
                        if transferred > 8_000_000:
                            return
                        (upstream if src is self.connection else self.connection).sendall(data)
        except (OSError, ValueError):
            return


ISOLATED_PROXY = "172.30.253.2:8080"


def assert_isolated():
    # Compose's internal bridge has no external IPv4 route. Fail closed on
    # normal Windows/host execution or a accidentally dual-attached container.
    if platform.system() != "Linux" or os.geteuid() == 0:
        raise RuntimeError("Run the non-root isolated Browser-Use container")
    routes = Path('/proc/net/route').read_text().splitlines()[1:]
    if any(len(row.split()) > 1 and row.split()[1] == '00000000' for row in routes):
        raise RuntimeError("Browser has a default IPv4 route; refusing capture")
    ipv6 = Path('/proc/net/ipv6_route')
    if ipv6.exists() and any(row.split()[0] == '0'*32 and row.split()[1] == '00' and row.split()[-1] != 'lo' for row in ipv6.read_text().splitlines() if row.strip()):
        raise RuntimeError("Browser has an external IPv6 route; refusing capture")
    # Test a direct public route without DNS or an AI call; a successful
    # connection is a hard failure, not permission to proceed via proxy.
    try:
        with socket.create_connection(('1.1.1.1', 443), timeout=2):
            pass
    except OSError:
        pass
    else:
        raise RuntimeError("Direct browser egress is reachable; refusing capture")


def snapshot(url, chrome, cli):
    url = approved_url(url)
    assert_isolated()
    safe_env = {k: v for k, v in os.environ.items() if k.upper() in {"PATH", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "HOME", "LANG", "LC_ALL"}}
    with tempfile.TemporaryDirectory(prefix="aariv-browser-use-") as profile:
        browser = None
        try:
            browser = subprocess.Popen([chrome, f"--user-data-dir={profile}", "--headless=new", "--remote-debugging-address=127.0.0.1", "--remote-debugging-port=0", "--no-first-run", "--disable-sync", "--disable-background-networking", "--disable-quic", "--force-webrtc-ip-handling-policy=disable_non_proxied_udp", f"--proxy-server=http://{ISOLATED_PROXY}", "--proxy-bypass-list=<-loopback>", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=safe_env)
            ready = Path(profile) / "DevToolsActivePort"
            for _ in range(60):
                if browser.poll() is not None:
                    raise RuntimeError("Isolated Chromium exited")
                if ready.exists():
                    break
                time.sleep(.25)
            else:
                raise RuntimeError("Isolated Chromium debugging endpoint did not start")
            port = int(ready.read_text().splitlines()[0])
            env = dict(safe_env)
            env.update(BU_NAME=f"aariv-{uuid.uuid4().hex}", BU_CDP_URL=f"http://127.0.0.1:{port}", BROWSER_USE_NO_UPDATE_CHECK="1")
            # The operator's URL becomes a quoted data literal, never executable code.
            script = f'''import json\nnew_tab({url!r})\nwait_for_load()\nprint('AARIV_SNAPSHOT:' + json.dumps({{'url': js('location.href'), 'text': js("document.body ? document.body.innerText.slice(0, 11000) : ''")}}, ensure_ascii=True))\n'''
            r = subprocess.run([cli], input=script, text=True, encoding="utf-8", capture_output=True, timeout=45, env=env, check=True)
            row = next((line.split("AARIV_SNAPSHOT:", 1)[1] for line in r.stdout.splitlines() if line.startswith("AARIV_SNAPSHOT:")), None)
            if not row:
                raise RuntimeError("Browser Use did not return the snapshot")
            data = json.loads(row)
            if urlsplit(approved_url(data["url"])).netloc != urlsplit(url).netloc or not data.get("text", "").strip():
                raise RuntimeError("Unexpected redirect or empty page")
            output=Path('/output')
            if not output.is_dir():raise RuntimeError('Dedicated snapshot mount missing')
            target = output / f"browser-{uuid.uuid4()}.txt"
            with target.open("x", encoding="utf-8") as f:
                f.write(f"Source URL: {data['url']}\n{data['text']}")
            return target
        finally:
            if browser is not None:
                browser.terminate()
                try:
                    browser.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    browser.kill()
                    browser.wait(timeout=5)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--url")
    p.add_argument("--review-file")
    p.add_argument("--chrome")
    p.add_argument("--cli", default="browser-use")
    p.add_argument("--lang", choices=sorted(LANGS), default="en-IN")
    p.add_argument("--port", type=int, default=4173)
    p.add_argument("--confirm-paid", action="store_true")
    a = p.parse_args()
    if a.url and a.chrome and not a.review_file and not a.confirm_paid:
        print(f"Review private snapshot before sending: {snapshot(a.url, a.chrome, a.cli)}")
    elif a.review_file and a.confirm_paid and not a.url:
        path = Path(a.review_file).resolve()
        allowed_parents={PRIVATE.resolve(),(PRIVATE/'browser-isolated').resolve()}
        if path.parent not in allowed_parents or not path.name.startswith("browser-") or path.suffix != ".txt" or path.stat().st_size > 48_000:
            raise ValueError("Select a generated private browser snapshot")
        print(f"Private proposal bundle: {transcript_review(make_aariv(a.port, True), path.read_text(encoding='utf-8'), a.lang, origin='browser')}")
    else:
        p.error("Use --url and --chrome for read-only snapshot OR --review-file and --confirm-paid for extraction")
