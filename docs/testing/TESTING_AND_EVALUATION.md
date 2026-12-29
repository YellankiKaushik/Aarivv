# Testing and evaluation

Run from the project root on Node 24, with no credentials required for nonbillable tests:

```powershell
npm ci --offline
npm test
npm run build
npm run docs
npm run release:check
npm run release:vercel
node scripts/release-source-check.mjs
git diff --check
```

Optional existing Python runtime (Windows PowerShell): `& .\.aariv-data\venvs\pipecat\Scripts\python.exe -m unittest discover -s integrations -p "test_*.py"`. Document and LiveKit isolated environments may have different installed native SDKs; run their focused tests when compatible. Current agent-side Windows process creation failed before tests (exit 101, no system Python visible); run from your normal owner Windows terminal, retaining the existing runtimes:

```powershell
$env:PYTHONDONTWRITEBYTECODE = "1"
& .\.aariv-data\venvs\pipecat\Scripts\python.exe -m unittest discover -s integrations -p "test_*.py"
& .\.aariv-data\venvs\document\Scripts\python.exe -m unittest discover -s integrations -p "test_bridge.py"
& .\.aariv-data\venvs\livekit\Scripts\python.exe -m unittest discover -s integrations -p "test_livekit_gateway.py"
```

If the launcher is inaccessible in the normal terminal, inspect the existing Python installation and venv base interpreter before making any changes. Never install or call services merely to rerun fixture tests.

Normal Windows with Chrome path default or private `CHROME_PATH`:

```powershell
npm run test:ui-browser
```

This creates an isolated loopback server and browser profiles, executes landing, workspace/login and synthetic extraction recovery, and writes an ignored source-fingerprinted receipt. No .env credentials or real provider/Auth calls. Existing 2026-12-29 actual three-stage PASS fingerprint covers 53 runtime/browser/package files. Documentation/tooling changes outside that fingerprint do not invalidate the evidence. Rerun after covered source change, never mark launch failure as pass.

`npm run docs` validates public normative metadata, verifies exact available owner originals, checks all maintained local Markdown links and anchors; generated crosswalk is derived from reviewed JSON. If an intentional reviewed traceability change alters it, run `node scripts/generate-docs.mjs --write-index` then revalidate; architecture and evidence are not overwritten. Private originals intentionally absent in public clones.

## Evidence levels

- Deterministic and synthetic tests prove code behavior under stated fixtures, not live external services.
- Actual Chromium acceptance measures real viewport/interaction paths, not physical-device, complete localization or accessibility certification.
- Genuine provider evidence records actual authorized HTTP response, usage and human review; English flagship preserved. Do not repeat paid calls merely for a new report.
- Hosted security requires actual authorized preview Auth, tenant isolation, quota denial, reviewer and restore checks. Artifact checks and public route availability are insufficient.

See [current status](../release/STATUS.md), [master register](../release/DEVELOPMENT_CLOSURE_REGISTER.md), [validation evidence](../evidence/manifest.md) and [NFR targets](NFR_SLO_REGISTER.md).
