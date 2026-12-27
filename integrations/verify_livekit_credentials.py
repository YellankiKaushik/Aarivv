"""Read-only official SDK cross-check of the exact configured project/key pair."""
import asyncio
import json
import logging
import re
from pathlib import Path
from uuid import uuid4
from urllib.parse import urlsplit
from dotenv import dotenv_values
import aiohttp
from livekit import api
from livekit.api.twirp_client import ServerError


async def check():
    logging.disable(logging.CRITICAL)
    cfg = dotenv_values(Path(__file__).resolve().parents[1] / '.env', interpolate=False)
    url, key, secret = (cfg.get(k) for k in ('LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET'))
    u = urlsplit(url or '')
    if u.scheme != 'wss' or not re.fullmatch(r'[-a-z0-9]+\.livekit\.cloud', u.netloc, re.I) or u.path or u.query or u.fragment or not key or not secret:
        return {'status': 'FAIL', 'detail': 'Invalid project URL/key configuration'}
    name = 'aariv-check-' + str(uuid4())
    try:
        async with api.LiveKitAPI(url=url, api_key=key, api_secret=secret, timeout=aiohttp.ClientTimeout(total=12), failover=False) as client:
            response = await client.room.list_rooms(api.ListRoomsRequest(names=[name]))
            if any(room.name != name for room in response.rooms):
                return {'status': 'FAIL', 'detail': 'Unexpected room response'}
        return {'status': 'PASS', 'detail': 'Official SDK authenticated ListRooms; no room created'}
    except ServerError as exc:
        return {'status': 'FAIL', 'httpStatus': exc.status, 'detail': 'Project credential pair rejected' if exc.status == 401 else 'Room-list API rejected request'}
    except Exception:
        return {'status': 'BLOCKED', 'detail': 'SDK network or runtime error (no credential details logged)'}


if __name__ == '__main__':
    report = asyncio.run(check())
    print(json.dumps({**report, 'paidRequests': 0, 'roomsCreated': 0}))
    raise SystemExit(0 if report['status'] == 'PASS' else 1)
