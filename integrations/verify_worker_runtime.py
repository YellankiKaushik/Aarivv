"""Import and exercise the real installed SDK/FastAPI worker entry point.
Only in-process HTTP health and unsigned-request rejection; no room/media/AI.
"""
import argparse
import json
import os
import secrets

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('component',choices=('pipecat','livekit'))
    args=parser.parse_args()
    # Intentionally not the real keys or origin: signed admission is denied.
    os.environ['AARIV_RTC_WORKER_TOKEN']=secrets.token_urlsafe(48)
    os.environ['AARIV_WORKER_URL']='https://activation.aariv.test'
    os.environ['LIVEKIT_URL']='wss://activation-fixture.livekit.cloud'
    os.environ['SARVAM_LIVE_ENABLED']='false'
    os.environ['SARVAM_REALTIME_ENABLED']='false'
    os.environ['LIVEKIT_ENABLED']='false'
    for key in ('SARVAM_API_KEY','LIVEKIT_API_KEY','LIVEKIT_API_SECRET'):
        os.environ.pop(key,None)
    if args.component=='pipecat':
        from rtc_gateway import create_app
        route='/v1/rtc/offer'
    else:
        from livekit_gateway import create_app
        route='/v1/livekit/arm'
    from fastapi.testclient import TestClient
    with TestClient(create_app()) as client:
        health=client.get('/health')
        assert health.status_code==200 and health.json()['paidProbe'] is False
        refused=client.post(route,json={})
        assert refused.status_code==403
        if args.component=='livekit':
            # Disabled admission and enabled-but-unsigned admission must both deny.
            os.environ['LIVEKIT_ENABLED']='true'
            try: assert client.post(route,json={}).status_code==403
            finally: os.environ['LIVEKIT_ENABLED']='false'
        assert client.get('/docs').status_code==404
    print(json.dumps({'component':args.component,'sdkEntryPoint':'PASS','health':'PASS','unsignedAdmission':'PASS','paidRequests':0,'actualMedia':'NOT TESTED'}))

if __name__=='__main__':main()
