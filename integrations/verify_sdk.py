"""Non-network SDK compatibility checks; use the installed component venv."""
import argparse
import importlib.metadata as metadata
import json
import sys
import os


def verify(component):
    if component == 'python':
        if sys.version_info < (3, 11):
            raise RuntimeError('Python 3.11 or newer required')
        return {'python': sys.version.split()[0]}
    if component == 'pipecat':
        from sarvamai import AsyncSarvamAI, RealtimeAudioInput, RealtimeEnd
        from pipecat.pipeline.worker import PipelineWorker
        from pipecat.workers.runner import WorkerRunner
        from pipecat.runner.types import SmallWebRTCRunnerArguments
        from pipecat.runner.utils import create_transport
        from pipecat.transports.smallwebrtc.request_handler import SmallWebRTCRequestHandler
        from pipecat.transports.smallwebrtc.transport import SmallWebRTCTransport
        # Import Aariv's real pipeline implementations, not just package names.
        import pipecat_voice, pipecat_webrtc, fastapi, uvicorn, httpx
        assert metadata.version('pipecat-ai') == '1.15.0'
        assert metadata.version('sarvamai') == '0.1.52'
        client = AsyncSarvamAI(api_subscription_key='non-network-sdk-check')
        assert callable(client.speech_to_text_realtime_streaming.connect)
        return {name: metadata.version(name) for name in ('pipecat-ai', 'sarvamai')}
    if component == 'livekit':
        from sarvamai import AsyncSarvamAI, RealtimeAudioInput, RealtimeEnd
        from livekit import agents, rtc, api
        # The standalone example reads .env on import; shadow its credentials.
        os.environ.update(LIVEKIT_URL='wss://activation-fixture.livekit.cloud', LIVEKIT_API_KEY='fixture_key', LIVEKIT_API_SECRET='fixture_not_a_real_secret')
        import livekit_gateway, livekit_voice, fastapi, uvicorn, httpx
        assert hasattr(agents, 'AgentServer') and hasattr(rtc, 'AudioStream') and hasattr(rtc, 'Room')
        assert callable(api.LiveKitAPI)
        client = AsyncSarvamAI(api_subscription_key='non-network-sdk-check')
        assert callable(client.speech_to_text_realtime_streaming.connect)
        return {name: metadata.version(name) for name in ('livekit-agents', 'livekit-api', 'sarvamai')}
    if component == 'document':
        import pypdfium2
        from PIL import Image
        return {name: metadata.version(name) for name in ('pypdfium2', 'Pillow')}
    if component == 'managed-voice':
        from sarvam_conv_ai_sdk import AsyncSamvaadAgent, InteractionConfig, InteractionType
        from sarvam_conv_ai_sdk.messages.types import UserIdentifierType
        return {'sarvam-conv-ai-sdk': metadata.version('sarvam-conv-ai-sdk')}
    if component == 'browser':
        import browser_use
        return {'browser-use': metadata.version('browser-use')}
    raise ValueError('Unknown component')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('component', choices=('python', 'pipecat', 'livekit', 'document', 'managed-voice', 'browser'))
    args = parser.parse_args()
    print(json.dumps({'component': args.component, 'versions': verify(args.component), 'status': 'PASS', 'providerRequests': 0}))
