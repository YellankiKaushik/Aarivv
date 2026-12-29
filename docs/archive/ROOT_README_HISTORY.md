# Aariv - Voice to Action

> Historical snapshot from the previously published baseline. The [current documentation index](../README.md), [release status](../release/STATUS.md) and [owner activation](../release/OWNER_ACTIVATION.md) supersede old instructions. Do not execute historical paid commands.

**Final local release regression:** 257/257 JavaScript tests; 116 modules; loopback 27 static/7 denied, 18.803 ms, zero external requests; 68-file protected Vercel artifact PASS; 237 source candidates scanned, zero violations/private tracked paths. The corrected Windows all-three-stage browser receipt is independently fingerprint-matched. No candidate hosted deployment, reviewer provisioning, new paid calls, external writes, credential/quota changes or publication.

**FINAL Windows browser acceptance: PASS (2026-12-29 IST).** Actual owner Windows Chromium direct-loopback harness PASS, all three stages, 22.201 s; private receipt ui-acceptance-1905ceb3-7cea-41ba-8a26-63a81598a01b.json; current exact fingerprint 8916860c357787ad9bad9c6d6ba5ee3d73e5c10c4c247e81b691591cca8abc44 independently reproduced across 53 files; source unchanged; 0 paid calls. Landing 1440/768/390/320, workspace 1280/768/430/390/360/320, ten workspaces, Hindi/Telugu route sweep and login Hindi persistence/Telugu/English restore, synthetic denied login, capture audio denial/local WAV, review/dependencies, focus/completion/replan, knowledge/learning/family/budget/privacy. Synthetic extraction at 390px rejected truncated schema, explicit retry accepted, two mocked requests, focus and replan passed. This is real browser execution with synthetic Auth/provider only, not new genuine provider or hosted verification. Final architecture source map: 49 sections, 218 numbered subsections, 10 appendices, 37-question significant-component rubric; verified original headings, hashes, requirement IDs and local evidence links. Hosted preview, real Auth/reviewer, physical hardware accessibility and novel service verification remain separate. No push, deployment, paid calls, credential or limit changes.

See the [master closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) for earlier failed runs, exact diagnosis and retained live evidence.

## Phase 5 release candidate — 29 December 2026 (IST)

**Scope:** ready for comprehensive local review and owner-approved publication preparation; actual hosted release and novel optional service gates remain distinct. Earlier verification summaries are historical.

### Run the nonbillable candidate

The complete browser harness has genuinely passed for the current fingerprint. To rerun after relevant source changes:

```powershell
npm run test:browser
$env:AARIV_BROWSER_EXTRACTION_FIXTURE='1'
npm run test:browser
Remove-Item Env:AARIV_BROWSER_EXTRACTION_FIXTURE
npm run test:ui-browser
```

The combined command runs landing, workspace/login, then synthetic extraction. For a standalone nonbillable manual fixture, run `node scripts/browser-fixture.mjs --login` and open the printed base + `/__test/login`; or `node scripts/browser-fixture.mjs --extraction` and open its `/app`. These use isolated temporary profiles and mocked HTTP only, no real Auth or Sarvam. Do not enter actual credentials.

```powershell
npm ci --offline
npm run start:review
# separate normal Windows terminal
npm run test:ui-browser
```

Homepage http://127.0.0.1:4174/ is anonymous and synthetic, without APIs or microphone. Manual application http://127.0.0.1:4174/app has the actual task and workspace lifecycle; fixtures are not real Auth/provider verification. Combined browser check writes a source-fingerprinted ignored receipt under `.aariv-data/verification`.

### Owner-only publication and hosted reviewer activation (not executed)

1. GitHub `YellankiKaushik/Aarivv` main and local HEAD both `300e12e1e76f97fa324530644bde5bbe48d0d82f`; preserve Phase 4/5 dirty changes. Windows browser rerun passed with current fingerprint. Exact final checks: `npm test`, `npm run build`, `npm run release:check`, `npm run release:vercel`, `node scripts/release-source-check.mjs`.
2. After explicit publication approval: `git status --short`; `git diff --stat`; `git switch -c phase5-review`; inspect source exclusions, including `.env`, `.aariv-data`, `.vercel/output`, runtime environments; `git add -A`; `git diff --cached --stat`; `node scripts/release-source-check.mjs`; `git commit -m "Aariv Phase 5 functional release candidate"`; `git push -u origin phase5-review`. Review/merge via GitHub only after approval; no force push.
3. Existing Vercel project and existing Supabase only. Server-side `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (or existing legacy aliases), `AARIV_SESSION_HMAC`, exact HTTPS `AARIV_ORIGINS`. Preserve existing private values. Set `SARVAM_LIVE_ENABLED=false`, `SARVAM_CREDIT_BALANCE_CONFIRMED=false`, `LIVEKIT_ENABLED=false`, optional connectors off; no quota changes. Follow [docs/deployment/VERCEL_DEPLOYMENT.md](../deployment/VERCEL_DEPLOYMENT.md) for protected Preview. Private `AARIV_VERIFY_URL` exact preview HTTPS origin and optional owner-only `AARIV_VERCEL_BYPASS`; after owner approves temporary account creation run `node --env-file-if-exists=.env scripts/verify-protected-preview.mjs --confirm-synthetic` (two isolated synthetic users, actual hosted auth, storage, quota denial, family lifecycle and scoped cleanup; no paid calls).
4. Public demo for all judges. For full hosted app access, owner may explicitly authorize a 24-hour isolated private reviewer account after deployment and policy check:

```powershell
.\scripts\New-ReviewerAccount.ps1 -HostedOrigin 'https://aarivv.vercel.app'
# On completion, replace RUN_UUID with the exact reported run UUID:
node --env-file-if-exists=.env scripts/reviewer-account.mjs revoke --confirm-reviewer-revoke RUN_UUID
```

Use only an authorized reviewer-accessible Aariv HTTPS origin; protected Preview must permit the reviewer without distributing bypass secrets. Script checks current hosted policy and unsigned denial before creating anything, prompts for a unique reviewer-only password privately, creates fresh synthetic alias with `paid_enabled=false` and `external_enabled=false`, verifies login/empty workspace/realtime denial/logout, and prints alias/run/expiry only. Share only synthetic alias and password privately with the authorized reviewer; never owner credentials, service key, quota access or bypass. Reviewer can use manual capture/planning, learning, expenses, family drafts and exports; no paid services, external connectors, family exchange, workers or global account metadata. Server enforces expiry on every request. Revoke exact marked identity after judging; receipt contains no password. If uncertain inspect private receipt and marker before retry; no arbitrary deletion. Not yet genuinely provisioned/hosted verified.

### Novel Sarvam verification (operator only; no replay of successful English flagship)

Before each command, owner must reconcile remaining real allowance and unchanged day/session limits, explicitly approve that operation, and confirm existing live flags privately. No automatic retries; review each private receipt. Use original consented short fixtures and replace placeholders with real paths.

| Ordinary documented API | Minimum novel receipt |
|---|---|
| Mayura/Translate | `npm run verify:provider -- mayura --lang=hi-IN --confirm-paid`; separately `npm run verify:provider -- translate --lang=te-IN --confirm-paid` if approved |
| Document AI | `node scripts/new-test-pdf.mjs` only if fixture absent; `npm run verify:provider -- document --lang=en-IN --file=.aariv-data/verification/aariv-notice.pdf --confirm-paid` (known-job bounded polls, no restart) |
| Dictate | `npm run verify:provider -- dictate --lang=en-IN --file=ORIGINAL_WAV --confirm-paid`; compare raw/cleaned |
| Prism | `npm run verify:provider -- prism --confirm-paid`; review label/abstention |
| Token Factory embedding | `npm run verify:provider -- embedding --confirm-paid`; public catalog and English 105B already demonstrated |
| Regional speech | `npm run verify:provider -- saaras --lang=hi-IN --file=ORIGINAL_HINDI_WAV --confirm-paid`; `npm run verify:provider -- bulbul --lang=hi-IN --confirm-paid`; separately Telugu `te-IN` with original Telugu WAV, human transcript/listening review. |

Voice Agents (authorized API/SDK deployment/version), Content Studio dubbing (entitlement, rights, credits, dedicated flag), Cowork (documented supported external interface and entitlement), private beta and realtime speech are conditional. No endpoints invented; see [Sarvam capability matrix](../integrations/sarvam/SARVAM_CAPABILITY_MATRIX.md).

### Optional integrations — exact remaining activation boundaries

- Notion: prior actual approved synthetic reviewed create/read/replay/update/reconciliation/cleanup PASS; do not repeat. Hosted owner only: retained `NOTION_API_KEY`, `NOTION_DATA_SOURCE_ID`, `NOTION_TITLE_PROPERTY`, `NOTION_ENABLED`, `AARIV_EXTERNAL_OWNER_ID` after owner identity verification. Never reviewer access.
- Calendar: Google Cloud Console enable Calendar API; Desktop OAuth client, authorized test user, dedicated calendar. Private `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_CALENDAR_ID`; blank refresh token. `npm run calendar:authorize -- --confirm-calendar-oauth` only owner consent. Read/preview then separately approved write; no automatic sync/delete.
- RAGFlow: dedicated instance/dataset/key `RAGFLOW_URL`, `RAGFLOW_API_KEY`, `RAGFLOW_DATASET_ID`, `RAGFLOW_ENABLED`; hosted HTTPS. `RAGFLOW_MUTATIONS_ENABLED=false` unless separate synthetic lifecycle approval. Verify selected-source retrieval and cleanup; general external PDF page mapping unsupported.
- Actual: dedicated INR test account and compatible SDK, `ACTUAL_SERVER_URL`, `ACTUAL_PASSWORD`, `ACTUAL_SYNC_ID`, `ACTUAL_ACCOUNT_ID`, `ACTUAL_CURRENCY`, optional encryption password. `npm run actual:service` for configured signed worker; hosted requires HTTPS `ACTUAL_SERVICE_URL`, `ACTUAL_SERVICE_TOKEN`, enable flags. Read-only, no bank actions; install only missing compatible runtime.
- Pipecat/LiveKit: past SDK/health genuine, not media. Existing Pipecat: `& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/pipecat_webrtc.py --transport webrtc`. Entitled realtime, reachable signed worker `AARIV_RTC_WORKER_URL`, `AARIV_RTC_WORKER_TOKEN`, ICE/TURN. LiveKit 401: matching `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` from same authorized project; `node --env-file-if-exists=.env scripts/verify-livekit-activation.mjs --enable-on-pass` only owner approval (read-only, no room). Separately approved short real session later.
- Browser-Use: start Docker Desktop Linux engine; `.\scripts\Run-IsolatedBrowser.ps1 -Url https://example.com/` tests restricted proxy and egress with no paid extraction. Review snapshot; no host fallback.
- Podcast Generator: preserved attributed source WAV assembly, bounded source/audio-review controls; genuine novel Bulbul segments/podcast listening requires allowance. FamilyBridge/Tutor Starter require exact authorized upstream URL, commit and compatible license; native substitutes not claimed. Four owner source ports and attribution retained.

See [master register](../release/DEVELOPMENT_CLOSURE_REGISTER.md), [as-built architecture](../architecture/DEEP_TECHNICAL_ARCHITECTURE.md), [source reuse](../SOURCE_REUSE.md), [credentials](../guides/CREDENTIALS.md). Local candidate ready for comprehensive nonbillable testing; hosted release and full submission acceptance not yet verified.

---
## Current phase: phone-first product and workspace (localhost first)

Review the public homepage, its clearly fictional demo and redesigned mobile-first workspace without using paid services:

```powershell
npm run start:review
```

- Homepage: http://127.0.0.1:4174/
- Redesigned manual workspace: http://127.0.0.1:4174/app
- Local sign-in alias: http://127.0.0.1:4174/login.html (redirects to workspace)

For ordinary local app execution using your existing private configuration, `npm start` serves the same homepage at http://localhost:4173/ and workspace at http://localhost:4173/app. The sample homepage never calls APIs or requests microphone access. The review server deliberately turns off provider/connector requests and the local realtime bridge. Existing bookmarks migrate to the new workspace URL. Hosted build is prepared with /app and /login.html, but no deployment during this phase.

Focused checks: npm run test:ui (86 targeted local checks); npm run test:ui-browser (normal Windows with Chrome or CHROME_PATH; captures ignored synthetic screenshots and checks landing, app, login fixture and extraction recovery without paid operations). Current corrected workspace/login and synthetic extraction browser acceptance PASS in normal Windows, exact receipt matches checked source. Physical device/hosted separately pending. Earlier workspace screenshots are labeled accordingly. See docs/release/DEVELOPMENT_CLOSURE_REGISTER.md.

**Pre-push release status (2026-12-27 IST):** Genuine English operator CLI flagship PASS: retained Saaras v4 transcript, new HTTP 200 105B extraction (two schema-valid tasks, 419 tokens, 332 ms), approved plan, genuine Bulbul v3 HTTP 200 (351 ms, valid 45,202-byte WAV), operator-confirmed listening, focus completion and approved adaptive replan (revision 5, one completed task). Private checkpoints and canonical final state verified read-only. Daily 6/6 and original session 4/4 reservations consumed; no additional paid calls. Actual desktop/mobile-width Chromium and Notion sync, Supabase schema/Auth/two-user/quotas, native PDFium and Pipecat SDK/health evidence preserved. Clean secret-free source snapshot offline install, 206 JS tests, 98 syntax modules, local HTTP and 58-file Vercel artifact all passed; Python 21 passed, one optional PDFium skipped in this interpreter (previous native runtime pass retained). Source/history audit found no configured credential bytes or credential-pattern matches; GitHub main still matches local base. Source ready for owner-managed non-force push to a review branch; hosted preview/security and real multilingual/device/realtime checks still pending. No push, deployment, or automatic live calls performed. LiveKit disabled; optional Calendar/RAGFlow/Actual deferred. Earlier instructions to retry the flagship are historical; do not repeat it.


**Current core release recovery (2026-12-27 IST):** Actual owner-run Saaras v4 HTTP 200 correct short English transcription (300 ms), 105B HTTP 200 two schema-valid tasks (419 tokens, 259 ms), Notion reviewed create/read/replay/update/reconciliation/exact cleanup, and real desktop/mobile-width Chromium including extraction recovery, review/focus/replan PASS. Earlier 105B smoke and Supabase/PDFium/Pipecat evidence preserved; no repetition. The flagship stopped only at invalid HH:MM; transcript retained, task values not saved. Recovery now validates/re-prompts time before paid calls, saves exact normalized extraction and guidance receipts privately, and uses original quota session. Daily 4/6 and session 2/4 reservations used; two remain. 206/206 JS, 97 syntax modules PASS; no new paid requests or deployment. **Next only:** `npm run verify:flagship -- --resume=flagship-b97504b8-df54-4efd-b78c-3e8f5aa285be --confirm-paid --reconciled` in normal Windows after confirming balance: reused Saaras, one explicitly approved replacement 105B, one Bulbul, then review/focus/completion/replan. Actual hosted, physical-device and multilingual acceptance remain; LiveKit disabled; Calendar/RAGFlow/Actual deferred. All earlier summaries below are historical. Evidence: `docs/evidence/core-release-resume.md`.


**Current live core (2026-12-27 IST):** Genuine 105B structured extraction passed (375 tokens, 262 ms, all six task checks); 199/199 JavaScript tests. Verified Supabase infrastructure, Notion read, Pipecat SDK/worker and native PDFium retained. Next use the single interactive Windows command `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Verify-CoreRelease.ps1`. No smoke repeat. Optional integrations remain disabled. [Current release readiness](RELEASE_READINESS.md); [deployment](../deployment/VERCEL_DEPLOYMENT.md). Previous status summaries below are historical.

**Live Sarvam update (2026-12-27 IST):** Actual owner-run 105B receipt (2026-12-27 IST): HTTP 200, /v2/chat/completions, reported model sarvam-105b, prompt 227, completion 1400, total 1627 tokens, 3195 ms; application rejected with provider_schema. Authentication and inference genuinely succeeded; no valid task proposal or end-to-end live workflow yet. The private operator evidence retained receipt/usage only, not response content, finish_reason, or domain error; historical exact payload mismatch is unknowable. Completion usage equals the original 1400 max_tokens, so token exhaustion is a documented, plausible cause, not proven. 190/190 JavaScript tests and protected Vercel artifact pass after extraction hardening. Next: confirm remaining balance and run exactly one operator retry: npm run verify:provider -- smoke --confirm-paid. On successful expected ten-minute task, proceed separately with reviewed three-call Saaras/105B/Bulbul flagship and protected hosted acceptance. Local ledger at inspection 1/6 daily reservations; session limit 4; real credits are not request counts. LiveKit disabled after 401; Calendar/RAGFlow/Actual deferred. See [current release readiness](RELEASE_READINESS.md).

**Current core release (2026-12-27):** Supabase actual tenant/auth/quota/job/family tests, authenticated Notion data-source read, native PDFium, Pipecat/LiveKit SDK and worker health, actual Chromium desktop/mobile-layout keyboard/browser journey and protected Vercel artifact all passed. LiveKit credentials rejected (401); explicitly disabled, not a core blocker. No genuine Sarvam inference or deployed preview yet. Final JavaScript regression 166/166; focused Python LiveKit gateway 4/4; verified runtimes do not need reinstalling. Next deliberate owner step after confirming balance/reconciling old reservations: `npm run verify:provider -- smoke --confirm-paid`. [Closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) | [Deployment](../deployment/VERCEL_DEPLOYMENT.md). Earlier summaries below are historical.

**Current service activation (2026-12-27):** 163 JavaScript tests passed, 20 Python passed / 1 PDFium skip; protected Vercel artifact and local HTTP/secret preflight pass. Owner reports Supabase migrations 001/003/004/006 succeeded; actual service checks blocked by DNS, and Chromium failed before rendering. [Closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) · [Actual evidence](../evidence/final-activation-verification.md) · [Deployment](../deployment/VERCEL_DEPLOYMENT.md).

Turn an unstructured thought into a reviewed, feasible action plan. Aariv combines its original canonical task engine with selective owner-authorized source ports from four prior repositories and the Apache-licensed Sarvam Cookbook podcast audio assembly. See [source reuse](../SOURCE_REUSE.md) and [third-party notices](../../THIRD_PARTY_NOTICES.md).

## Activate existing services (one Windows command)

From the project directory in a normal Windows terminal:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Activate-Aariv.ps1 -InstallRuntimes
```

This preserves private credentials, verifies actual Supabase schema, creates and cleans two synthetic accounts only after schema admission, verifies Notion read access and LiveKit room-list authentication without a room, checks public Sarvam catalog connectivity, and runs local tests/build/browser checks. A passing Notion read may set only `NOTION_ENABLED=true` in the existing local `.env`. The default never makes paid calls. Add `-CreateOwner` only if you need one new login; add `-PaidSmoke` only when explicitly authorizing one bounded 105B request, or `-VoiceFile <wav>` to review three individual flagship calls instead. Reports are private under `.aariv-data/verification/`; do not upload them. No service keys need to be re-entered. Calendar, RAGFlow and Actual connected modes remain disabled. Real hosted RTC requires a reachable worker runtime, not a Vercel function. Do not deploy until the actual gates pass.

## Approved Supabase release closure - 2026-12-27

**137/137 JavaScript and 12/12 Python passed**, 68 module checks, local HTTP security and Vercel artifact pass. Actual DB, live provider and real browser/mobile verification remain outstanding. Supabase now selected: modern publishable/secret API keys supported (legacy aliases compatible), migration 006 hosted realtime grant/session/quota/status and rollback test 007 added; .env secret generated privately and existing assignments preserved. Bounded ZIP page image processing, safe table/reading-order map, optional trusted offline PDF raster preparation and further Hindi/Telugu labels/common errors implemented. No new paid API calls or deployment. See [closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md), [actual evidence](../evidence/supabase-release-verification.md), [one credential checklist](../guides/CREDENTIALS.md) and [exact setup](../deployment/VERCEL_DEPLOYMENT.md). Do not configure optional services for the initial protected preview. Current local flags were retained; keep cloud paid flags off until verified.
## Current execution phase — integrated voice-to-action

V3 and the complete supplemental mobile plan are present and read; V3 remains unchanged. Actual source ports now power capture, next-action ranking, goal progress and timetable extraction. Today prioritizes the next executable action; capture includes typing, microphone and bounded local WAV selection. Completion proposes a remaining-time schedule requiring approval. Learning includes one consented Bulbul request per source segment and local WAV assembly using the official cookbook component. Five bottom tabs and the shared inbox retain existing workspaces.

**No successful live provider response or protected hosted release yet.** Local environment and artifact checks pass. Actual browser startup and remote DNS remain blocked in the isolated execution environment; owner-reported normal Windows connectivity is separate. [Measured results and limits](../evidence/execution-phase-verification.md).

### Operator verification (normal Windows terminal)

After checking Indus balance/pricing and reconciling the earlier uncertain reservation, run the non-billable connectivity check. If it passes, deliberately choose one provider command.

```powershell
npm run connectivity:check
npm run env:check
npm run verify:provider -- smoke --confirm-paid
# Only after the smoke is reconciled and three more requests fit the limits:
npm run verify:flagship -- --file=".aariv-data/verification/aariv-test-en.wav" --lang=en-IN --confirm-paid --reconciled
```

The final command requires an interactive terminal and individual confirmations for Saaras, 105B and Bulbul. Review the transcript, plan, audio and replan; private evidence goes only to `.aariv-data/verification`. It never modifies personal tasks. It does not replace actual browser or hosted verification. For a local synthesized English WAV, use `powershell -File scripts/New-TestAudio.ps1` once; supply your own genuine Hindi/Telugu recording for language verification. Run `npm run test:browser` in a normal Windows terminal; no live API calls occur in that harness. `CHROME_PATH` may point to a compatible Chromium installation.

## Historical milestone — phone-first Aariv (2026-12-26)

**77/77 JavaScript and 3/3 Python tests pass.** Phone-first Today, Plan, Speak, Inbox, You navigation; original voice-start and typing path, exact reviewed plans, strategy comparison (deadline, priority and quick wins), workspace directory and installable static shell. PWA worker does not cache API responses or account HTML. Actual browser acceptance remains blocked. One consolidated `.env.example`, all existing private assignments preserved. `npm run env:check` redacted validation; `npm run env:complete` appends only missing defaults. Do not paste keys or upload `.env` to Vercel. `npm run actual:service` passes only scoped Actual credentials. The attachment transfer for the supplemental mobile document failed DNS; implementation follows the detailed user instructions and unchanged V3 while awaiting local copy. GitHub owner reuse confirmed; organizer eligibility not established, so no legacy code imported. [Mobile milestone evidence](../evidence/mobile-milestone-verification.md). Current existing user-specified destination `https://aarivv.vercel.app/` is not a verified new deployment.

## Previous milestone — Vercel preparation (2026-12-26)

**72/72 JavaScript tests + 3/3 Python bridge tests pass; local HTTP release check and Vercel artifact check pass. No production URL or genuine Sarvam success yet.** Original 60 JS and all three Python tests maintained. The Vercel build packages static UI and a protected Node 24 API. The cloud target includes explicit sign-in/member authorization, CSRF, versioned per-user storage, durable global/user quotas, request/receipt idempotency, privacy reset and limited worker authorization. Real database/Auth deployment is not verified; the prepared Supabase reference adapter is optional to choose, and local mode needs no cloud account. A public deployment without a durable backend fails closed.

Read [docs/deployment/VERCEL_DEPLOYMENT.md](../deployment/VERCEL_DEPLOYMENT.md) for exact settings, private variable names, backend options, migration/real DB gate, preview, bounded live verification and rollback. `npm run release:vercel` builds and checks the deployment artifact locally; `npm run connectivity:check` is non-billable DNS/TLS/HEAD only. `npm run verify:cloud -- smoke --confirm-paid` intentionally requires private credentials/real protected preview and explicit consent; never run this during build/startup. No Vercel project linked; DNS is restricted and a durable backend choice remains with the owner. No paid infrastructure provisioned.

New product work: restricted 1–5-page static PDF with editable page evidence; reviewed grounded 105B semantic learning; reviewed receipt-to-expense suggestions; manual scoped Notion/Calendar imports and reviewed creates; four-minute scoped voice/browser runtime capability; separately deployable signed Actual read-only service. Runtime SDKs/accounts remain unverified, no automatic remote actions. [Milestone 4 as built](FOURTH_MILESTONE_AS_BUILT.md), [measured results](../evidence/milestone4-verification.md), [traceability](../development/TRACEABILITY.md), [separate runtime instructions](../../services/README.md). The following local-mode instructions and historical milestone details remain useful; where conflicting, this latest status and evidence take precedence.

## Run locally

Requires Node.js 24 and npm. No third-party dependencies. In PowerShell from this folder:

```powershell
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm start
```

Open `http://localhost:4173` in your own browser on the same computer. Server binds only to loopback; do not expose it publicly. If the runtime has isolated network namespaces, use a normal local terminal. In-app browser verification was blocked in the build environment.

### Live Sarvam configuration

`.env` already exists and is ignored. The private key is present and both authorization flags were enabled at the latest check. One owner-authorized 105B smoke attempt failed DNS before a provider response; the local request reservation remains counted and the actual charge is unknown. Reconcile the balance and DNS before further calls. Edit privately:

- `SARVAM_API_KEY`: your authorized Indus key (never paste in chat or commit it).
- `SARVAM_CREDIT_BALANCE_CONFIRMED=true`: only after privately confirming event balance and pricing.
- `SARVAM_LIVE_ENABLED=true`: only after the above and when you intentionally want paid requests.
- `SARVAM_DAILY_CALL_LIMIT` and `SARVAM_SESSION_CALL_LIMIT`: conservative request-count caps, **not credit amounts**. Defaults 6/day and 4/session. Reconcile in Indus.

Restart the server after editing. `npm run smoke:live` performs exactly one configured 105B extraction attempt; run it deliberately when authorized, not while another server process is making calls. It preserves a reserved request on uncertainty. No inference from tests, startup or health checks. `.env.example` is the committed template.

## Current implementation

- Manual capture, draft edit and review, deterministic dependency graph/scheduler, IST availability, locked slots, next action, focus and versioned replan; browser-local JSON export/import/reset and separate synthetic demo.
- Live-capable guarded adapters for Saaras v4, 105B, Bulbul v3, Mayura, Dictate, Prism and single-page PNG/static PDF Document AI. Bound inputs, consent, fixed endpoints, no automatic retries, server-only key, local request cap. **Contract fixtures passed; one actual authorized 105B attempt failed with network_error before any provider response. No genuine live success.**
- Local text sources, exact cited retrieval/105B excerpt selection, source-linked study set and transparent keyword assessment with adaptive due dates, source narration script, opt-in duration memory, family reminder/message draft and redacted local share, integer-paise expense ledger/limits/reviewed corrections and CSV, local .ics export.
- Documented Notion and Calendar create-only reviewed adapters, RAGFlow retrieval and optional official Actual Budget SDK read-only account snapshot. Local fixtures pass; **no connected service verified**. No automatic communication, bank action or public sharing. Copy private configuration entries from `.env.example` into the existing `.env`; configure only your authorized sandbox account and enable each connector deliberately. Actual requires compatible `@actual-app/api` package (not installed); CSV export is not a live integration.
- Conversational coach uses the explicitly selected 105B conversation model; formal Sarvam Translate option separate from Mayura. A separate Document Translation job for a selected plain-text source (up to 1000 characters and one target) and one 31–60-second PCM WAV Saaras batch job have scoped, bounded, manually checked lifecycle adapters. They are fixture verified only, not live. No inference on startup or typing. Expanded Hindi/Telugu static control coverage and exact voice navigation; some dynamic help/error messages remain English and human locale review is pending.

Start with **Try synthetic demo** or **Capture thought**. Review task title, duration, date, priority and prerequisites, preview the plan, then confirm. Open Today or Focus, complete a ready task, and use Goals & plans to preview a changed timetable. No draft mutates accepted tasks.

## Evidence and limitations

See [docs/release/STATUS.md](../release/STATUS.md), [traceability](../development/TRACEABILITY.md), [architecture](../architecture/DEEP_TECHNICAL_ARCHITECTURE.md), [milestone 3 as-built](THIRD_MILESTONE_AS_BUILT.md), [flagship demo runbook](../guides/DEMO.md), [actual verification](../evidence/milestone3-verification.md), and [implementation ledger](../evidence/IMPLEMENTATION_VERIFICATION_LEDGER.md). 60 Node automated tests passed including all previous 41, plus 3 Python bridge tests; external responses are synthetic fixtures, not live API evidence. `npm run test:browser` is the real-browser, zero-paid-call harness; it failed to start Chrome in the restricted environment (Crashpad). Run in a normal local terminal, optionally set `CHROME_PATH` to an installed Chromium-compatible binary. UI/input/output locale accuracy remains unverified by humans. No public deployment, release, submission or organizer reuse approval is claimed. Do not deploy this loopback-only server as a public key-backed API. Public serving requires authentication, tenant storage, TLS, consent/retention and an approved hosting target.


## Milestone 3 — unified workflow and optional runtime setup

Document, knowledge, learning, audio recall, family, budget and approved-workflow suggestions now share the same source-linked review inbox, task dependencies, scheduler, focus and replan. A selected document can be combined with a transcript for explicitly consented extraction; other sources stay local. Review a proposed action and approve a schedule; only approved plans create accepted tasks. Local share/import and source/memory privacy clear are available. Token Factory catalog, read-only managed Voice Agents deployment and separate opt-in Content Studio dubbing have documented contract fixtures, no verified remote results. Details in [capability matrix](../integrations/sarvam/SARVAM_CAPABILITY_MATRIX.md) and [integration register](../integrations/external/INTEGRATION_REGISTER.md).

### Local release check and startup

```powershell
npm ci --offline
npm run build
npm test
npm run docs
npm run release:check
npm run test:browser
npm start
```

Or `powershell -File scripts/Start-Aariv.ps1` (base install/build/tests/release check + local start, does not invoke a live provider). Browser harness may need `CHROME_PATH` configured and must be run in a normal Windows terminal. The base dependency-free install removes any untracked optional npm packages; install Actual SDK afterward when needed. The local release check is not a public deployment test.

### Optional integrations (normal network, separate terminals)

These are reproducible first-run/import commands, **not evidence the optional runtime has been verified**. PyPI/npm DNS resolution failed here; SDKs are not installed. Use Python 3.11+ and a documented compatible version. No old competition code is copied.

```powershell
# Choose one component; run the same command for livekit or browser if needed.
powershell -File scripts/Install-OptionalIntegrations.ps1 -Component pipecat -PythonPath python
powershell -File scripts/Test-OptionalIntegrations.ps1 -Component pipecat
python -m unittest discover -s integrations -p 'test_*.py' -v
```

After `npm start` in a separate terminal, network/balance reconciliation, private flag check and consent, use **one** bounded transport verification (two paid candidates, three with `-Speak`). Examples for PowerShell:

```powershell
# Pipecat finite WAV pipeline, with previously reviewed original/authorized fixture
& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/pipecat_voice.py .aariv-data/verification/aariv-test-en.wav --lang en-IN --confirm-paid
# OR one-use local WebRTC worker (default localhost:7860 only, do not host)
powershell -File scripts/Arm-Pipecat.ps1 -Language te-IN -Seconds 8 -ConfirmPaid
& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/pipecat_webrtc.py --transport webrtc
```

For LiveKit, install/test `-Component livekit`, privately fill the `LIVEKIT_*` entries in `.env` and set the authorized private room service credentials. Create a consented private test room and explicitly dispatch the named agent `aariv-reviewed-capture`. Arm only the approved room/participant, then run:

```powershell
powershell -File scripts/Arm-LiveKit.ps1 -Room YOUR_PRIVATE_TEST_ROOM -Participant CONSENTED_ID -Language hi-IN -Seconds 8 -ConfirmPaid
& .\.aariv-data\venvs\livekit\Scripts\python.exe integrations/livekit_voice.py dev
```

Only named participant audio can be captured; generated bundle/audio stays local. For Browser Use, install/test `-Component browser`, then choose a local installed Chrome executable and the isolated CLI. This is a read-only fixed public snapshot, not a secure browser network sandbox; do not use sensitive profiles or arbitrary pages.

```powershell
$browser = '.aariv-data/venvs/browser/Scripts/python.exe'
$cli = '.aariv-data/venvs/browser/Scripts/browser-use.exe'
& $browser integrations/browser_review.py --url https://example.com --chrome 'PATH_TO_CHROME_EXE' --cli $cli
# Review the generated private snapshot first. Then explicitly consent to one extraction:
& $browser integrations/browser_review.py --review-file 'PATH_TO_GENERATED_BROWSER_SNAPSHOT' --confirm-paid
```

Import the generated review JSON from `.aariv-data/transport` under Capture, inspect exact evidence, dependencies/durations, preview and approve. Do not share private artifacts publicly. These code paths make no automatic task mutation or tool write.

For Actual, choose the exact server-compatible SDK version, install `scripts/Install-OptionalIntegrations.ps1 -Component actual -ActualVersion X.Y.Z` with real numeric version, test via `Test-OptionalIntegrations.ps1 -Component actual`. Copy only needed entries from `.env.example` to the existing ignored `.env` privately; set authorized Notion/Google Calendar/RAGFlow/Actual/managed Voice Agents scope and enable individually. No external create except exact preview plus user confirmation. No real integration account verified in development. FamilyBridge and Tutor Starter are independent functions, not actual integrated upstream projects. Podcast Generator has a real Apache-licensed audio assembly and preset mapping source port, not the full upstream service.

### Paid verification and deployment

Do **not** rerun the smoke until DNS is restored and the existing reservation/actual Indus usage reconciled. `Resolve-DnsName api.sarvam.ai` is free. The one-profile, explicit `npm run verify:provider -- smoke --confirm-paid` command includes DNS preflight and creates redacted/private artifacts. Profiles: `catalog`, `saaras`, `bulbul`, `mayura`, `translate`, `document`, `prism`, `dictate`, `coach`. See [demo runbook](../guides/DEMO.md) for inputs and consent. Daily/session limits are request-count caps, not credit units. No live CI or automatic retries.

Production public deployment remains **blocked** by browser/live verification, single-local-profile security, tenant storage/auth, scalable usage control, dependency license audit, host authorization and genuine demo acceptance. Local 127.0.0.1 deployment commands above are verified by the HTTP gate; no public URL, security certification or submission claim. Do not port-forward or publicly expose the server. The tracked [V3 matrices](../development/TRACEABILITY.md) classify all acceptance/tests/work packages separately from unit-test counts.

## Development handoff
See [consolidated handoff](DEVELOPMENT_HANDOFF.md), [all V3 source-linked gaps](DEVELOPMENT_GAP_AUDIT.md), [consolidated credential register](../guides/CREDENTIALS.md), and [Vercel deployment](../deployment/VERCEL_DEPLOYMENT.md). Local development added reviewed Calendar updates, in-app reminders, saved multilingual drafts, semantic ranking, bounded static PDF translation, operator-only managed voice SDK session preparation, and a manual Cowork export; none of the provider paths are claimed live. The protected preview preflight command is npm run verify:cloud -- preflight after explicitly configuring a private test account; it uses no model call.

## Development closure sprint
See [the single current closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md), [actual local verification](../evidence/closure-sprint-verification.md), [V3 traceability](../development/TRACEABILITY.md), [consolidated credentials](../guides/CREDENTIALS.md) and [protected Vercel runbook](../deployment/VERCEL_DEPLOYMENT.md). No live provider verification or deployment is claimed.

### Current infrastructure closure

For a protected Supabase project run npm run env:check and npm run verify:supabase (read-only migration reachability); real rollback migration tests remain separate. Capture includes optional embedded Pipecat audio RTC, explicit bounded conversation turns and interruption of reviewed spoken guidance; see services/README.md. LiveKit remains a separate private-room runtime. Trusted offline PDF/image/DOCX conversion and source page previews are documented in docs/deployment/VERCEL_DEPLOYMENT.md. No live calls occur during builds or checks.
