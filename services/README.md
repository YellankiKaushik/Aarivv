# Separate Aariv runtimes (not Vercel Functions)

No new infrastructure is provisioned here. Earlier evidence includes installed Pipecat/LiveKit SDK/import and worker health, plus native PDFium preparation; actual media, Docker egress, account access and other optional service gates remain separate. See [current owner activation](../docs/release/OWNER_ACTIVATION.md). Do not use an incompatible serverless runtime for WebRTC, LiveKit dispatches, Chromium or Actual SDK cache. All configuration remains private.

## Actual Budget read-only service

Build the compatible official SDK (`X.Y.Z` must equal your documented server-compatible version):

```powershell
docker build -f services/actual.Dockerfile --build-arg ACTUAL_API_VERSION=X.Y.Z -t aariv-actual:preview .
npm run actual:service -- --docker # filtered local .env; no Sarvam credentials passed
```

Fill the Actual section of `.env` privately; set owner-authorized account and independent random worker token. `/health` reports only configuration status. The signed `POST /v1/actual/read` accepts one valid month and returns an aggregate, never transactions or account credentials. It enforces timestamp, signature, short replay cache and single-flight, uses one local worker with temporary **cache**, not durable app state. The Vercel handler requires owner membership and persistent DB admission. Expose only behind authenticated private HTTPS ingress; provision no paid service without owner approval. Set `ACTUAL_SERVICE_ENABLED`, `ACTUAL_SERVICE_URL` (exact HTTPS origin), `ACTUAL_SERVICE_TOKEN` on Vercel privately. Never put worker token into the frontend. A test passed actual local worker HTTP with synthetic SDK output; no installed SDK/account check.

## Pipecat and LiveKit one-turn voice

Use the Windows installation scripts in the [owner activation guide](../docs/release/OWNER_ACTIVATION.md), or build `services/voice.Dockerfile` with `COMPONENT=pipecat` or `livekit` and the exact SDK version you verified. The image does not automatically connect to media rooms or call Sarvam. Use the existing one-use arming files for local recording/approved named LiveKit room; mount a **private** transport directory if using a container (bundle outputs remain private). LiveKit agent needs private LIVEKIT credentials. Pipecat WebRTC dev runner must stay localhost/private; do not publicly expose it. No production streaming/RTC acceptance until real SDK and permissions are tested.

On a protected Aariv Vercel preview, sign in as an allowed paid member. Capture → Separate voice and browser runtime → choose voice or browser, exact language, consent, optionally spoken prompt → Arm one worker turn. Copy the displayed token privately into `AARIV_WORKER_TOKEN` and set `AARIV_WORKER_URL` to exact HTTPS preview origin in the separate worker's environment. Do not copy a session cookie or Sarvam key. Grant expires in four minutes and permits only ordered transcribe → extract → optional speak, or a single browser extract; each request still needs persistent global/per-user reservation. Worker grants can be revoked; logout or privacy clear revokes. No unreviewed task mutation. In-flight provider work cannot be recalled. Import the resulting private JSON bundle in Capture; review/approve. The same Python client chooses localhost when worker env variables are absent. No external worker executed here.

## Browser Use

Create isolated approved Windows/browser runtime using the existing version-pinned installation and test scripts. `integrations/browser_review.py` takes only public allowlisted URLs and makes a read-only text snapshot; no model-generated code, click, login, upload or arbitrary write. A separate browser grant permits one approved 105B extraction after inspecting the snapshot. Pinned DNS public-address CONNECT proxy now restricts the intended browser origin; real OS-level sandbox is still required; do not deploy internet-facing automation until egress/redirect/subresource enforcement on the actual host is verified. Runtime health: run `Test-OptionalIntegrations.ps1 -Component browser` (import/dependency check, no navigation or provider call).

FamilyBridge and Tutor Starter remain independent app pathways; Podcast Generator has an attributed official WAV assembly source port, not the full upstream service. RAGFlow/Notion/Calendar are REST integrations directly in the protected function; production credentials/dataset scope only for the configured external owner. No autonomous actions or public service credentials.

## Managed Voice Agents (operator only)
Install and import-check scripts/Install-OptionalIntegrations.ps1 -Component managed-voice and scripts/Test-OptionalIntegrations.ps1 -Component managed-voice. Use the official sarvam-conv-ai-sdk headless Python session: [docs](https://docs.sarvam.ai/voice-agents/deploy/sdks/python). Audit the exact positive committed sandbox version in the actual workspace (NO tools, hooks, telephony or external actions), privately set the separate flags and account billing approval. Use original 1-5s WAV and npm run verify:managed-voice -- --file=PATH --confirm-paid --confirm-no-tools. Explicit local only, one reservation per IST day, never run on startup/CI, process capped 30s, session capped 18s plus cleanup. Review the private managed JSON artifact and select it using Capture voice-bundle import; only user speech enters editable capture. No automatic extraction or second paid call. No actual SDK installation/account/session verified. Do not expose provider key or this operator workflow publicly.

## Hosted realtime operation (separate from batch grant above)

Only after actual database rollback checks pass and the owner explicitly enables the separate realtime provider flag. Capture > realtime > choose matching language and duration, consent, arm one grant. The worker needs the identical authorized server-side Sarvam key in its own private environment; the browser never receives that key. The token is a different one-use realtime grant, not the batch grant. For protected preview automation, optionally set the already documented AARIV_VERCEL_BYPASS only in the authorized worker environment. Set AARIV_WORKER_URL and AARIV_WORKER_TOKEN privately, without storing the grant in command history or permanent config, then for one consenting participant:

```powershell
# Pipecat (after optional install/import check; grant and flags configured)
.\scripts\Arm-Pipecat.ps1 -Language te-IN -Seconds 8 -Realtime -ConfirmPaid
& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/pipecat_webrtc.py --transport webrtc
# Or LiveKit, after creating a private authorized room and participant
.\scripts\Arm-LiveKit.ps1 -Room PRIVATE_TEST_ROOM -Participant TEST_PARTICIPANT -Language te-IN -Seconds 8 -Realtime -ConfirmPaid
& .\.aariv-data\venvs\livekit\Scripts\python.exe integrations/livekit_voice.py dev
```

Open the actual private runner/room client, watch in Aariv, cancel or import final, never retry a disconnected paid session automatically. SQL migration 006 validates the requested language/seconds and reserves one call before the provider socket connects. The worker authenticates each event, sends bounded status heartbeats and closes on revoke or communication loss. The separate room/runner remains supported. The optional embedded Pipecat client below supports bounded audio and local interruption of already-approved guidance, not an autonomous duplex model agent. Actual SDK/device, network and database tests remain pending.

## Embedded Pipecat RTC gateway (optional protected preview)

Install and import-test the Pipecat component first. Run one process on a separate controlled host with reachable WebRTC UDP media/ICE addresses and an HTTPS reverse proxy forwarding only `/v1/rtc/offer` and `/health` to the loopback gateway. Native ICE relies on reachable worker host candidates and peer-reflexive connectivity; no managed TURN or automatic ICE restart is currently configured. Do not expose a worker until its network egress, ICE reachability and SDK behavior have been tested. Use the same server-side authorized Sarvam key and realtime gate in the worker, `AARIV_WORKER_URL` = exact protected Aariv origin, and `AARIV_RTC_WORKER_TOKEN` = independent private signing token. In Vercel Preview set `AARIV_RTC_WORKER_URL` = gateway HTTPS origin and the identical `AARIV_RTC_WORKER_TOKEN`. Neither value is delivered to the browser. No permanent `AARIV_WORKER_TOKEN` is required for this gateway; the server creates a scoped grant per approved turn.

```powershell
.\scripts\Install-OptionalIntegrations.ps1 -Component pipecat
.\scripts\Test-OptionalIntegrations.ps1 -Component pipecat
# After privately exporting the required worker variables into this shell/service:
& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/rtc_gateway.py
```

GET `/health` is non-billable. After SQL tests and explicit paid-member/credit authorization, open the protected HTTPS Aariv Capture page, authorize one short voice turn, observe partial/final transcript, explicitly review the next-action reply, then separately consent to speech generation. Play approved guidance, start another authorized voice turn and verify manual and microphone-level interruption; disconnect and deliberately re-arm only after inspecting status/usage. Never run a paid call as a deployment health probe. Real SDK/media and account verification remain outstanding. LiveKit private rooms also support the embedded gateway below.

## Embedded LiveKit Cloud RTC gateway (optional protected preview)

The latest Windows activation verified the installed LiveKit SDK and worker health but project credentials returned HTTP 401. Keep LiveKit disabled. After correcting credentials privately, run the nonbillable `node --env-file-if-exists=.env scripts/verify-livekit-activation.mjs --enable-on-pass` check. Set LIVEKIT_ENABLED=true separately on the protected Preview and approved worker only after success. Do not reinstall existing verified runtimes. For new environments only, install the pinned Apache-2.0 LiveKit browser SDK and runtime; the installation script verifies exact version and license, saves a hash manifest, and uses no provider key. The Vercel build includes only the verified optional SDK, its license and the exact configured LiveKit origin in CSP; no CDN or wildcard access.

```powershell
.\scripts\Install-LiveKitBrowser.ps1
.\scripts\Install-OptionalIntegrations.ps1 -Component livekit
.\scripts\Test-OptionalIntegrations.ps1 -Component livekit
npm run release:vercel
# On the approved private worker host, after exporting required credentials:
& .\.aariv-data\venvs\livekit\Scripts\python.exe integrations/livekit_gateway.py
```

Use https://cloud.livekit.io/ and choose an authorized project and exact `wss://<project>.livekit.cloud` URL. Configure LIVEKIT_URL for build and server runtime on protected Vercel Preview; place LIVEKIT_API_KEY and LIVEKIT_API_SECRET server-side only. On the worker set LIVEKIT_URL, AARIV_WORKER_URL (protected preview origin), AARIV_RTC_WORKER_TOKEN (same independent signing secret as Vercel), SARVAM_API_KEY and SARVAM_REALTIME_ENABLED. The embedded worker does not need LiveKit account API secrets: scoped tokens are dispatched by the server. The standalone LiveKit Agents runner may need its own project API credentials. If Vercel protection is enabled, supply the authorized bypass to the worker as documented for hosted realtime.

Use one HTTPS reverse proxy with exact routes /v1/livekit/arm -> loopback 7862 and /v1/rtc/offer -> loopback 7861 (if Pipecat also installed); separate health routes can proxy each /health. Keep gateway single-process and access logs disabled; restrict egress and verify real network setup. Never expose origin credentials. A random room per explicit turn admits one microphone-only browser participant and one read-only worker with expiring tokens. The worker waits for real audio before durable Sarvam reservation, removes the browser participant and attempts revocation at completion. A failure to revoke still leaves a short-lived token; verify actual Cloud revocation behavior and network failure before production. Capture user selects LiveKit and gives explicit consent. Reconnect requires new approval; status is not proof of successful media. SDK and health verified; actual credentials, hosted media and native mobile verification remain pending.

## Browser-Use isolated capture (optional, not a release prerequisite)

Use a running Linux Docker Engine supporting isolated bridge gateway mode; do not run a browser snapshot directly on the Windows host. From the project root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Run-IsolatedBrowser.ps1 -Url https://example.com/
```

`services/browser.compose.yml` attaches the browser only to an isolated internal bridge, with no default route, no IPv6 or host bridge gateway. The separate proxy alone is dual-homed; it permits TCP CONNECT only to the selected exact HTTPS origin using public pinned IPs, with bounded transfer/time. Browser container is read-only, nonroot, without secrets, and rejects direct egress before capture. The proxy's encrypted tunnel does not itself inspect path or HTTP method inside TLS; this is public documentation capture only, no sign-in, agent-generated clicks, forms, uploads or writes. Use separate explicit review/extraction of the private snapshot, never an automatic paid call. Compose syntax checked, engine unavailable locally; real network and Chromium sandbox acceptance still required. If Chromium sandbox fails, fix the host runtime: never disable sandbox or fall back to host-network capture.

### Pipecat dependency correction

Pipecat's optional `sarvam` extra pins the older SDK (`sarvamai==0.1.28`), which is not used by Aariv's custom quota-controlled `realtime_capture.py`. Use `pipecat-ai[runner,webrtc]==1.15.0` with `sarvamai==0.1.52` instead; the installation uses the normal resolver and `pip check`, without skipping dependencies. The package and Worker API are documented upstream: https://github.com/pipecat-ai/pipecat/blob/main/pyproject.toml and https://pypi.org/project/pipecat-ai/1.15.0/. Actual resolver/import/worker test remains required on normal Windows. Existing LiveKit and PDFium installations are verified in place.
