# Aariv — consolidated development handoff

> Historical snapshot. For current decisions and verification scope, see [release status](../release/STATUS.md) and [owner activation](../release/OWNER_ACTIVATION.md). Do not execute obsolete paid or deployment commands.

**Development gate:** local implementation, fixture contracts, regression, security deny paths and Vercel artifact pass. **Full development, live acceptance and production release are not complete.** The user requested pre-live work only; no credentials changed, no paid requests, remote provider use, external actions, provisioning, Git push or deployment. Current owner-authorized source ports and security controls are retained. No new master prompt.

Read this document with the original V3 and mobile implementation specification, which are unchanged. [Audit](DEVELOPMENT_GAP_AUDIT.md) maps all 30 FR, 22 NFR, 56 AT, 24 IMP, 12 SV and 9 EXT with source/test paths and exact gaps. [Traceability](../development/TRACEABILITY.md) plus [actual evidence](../evidence/development-completion-verification.md) are canonical. [Credentials](../guides/CREDENTIALS.md) is the single 53-variable register; .env was not changed. [Deployment](../deployment/VERCEL_DEPLOYMENT.md) is the Vercel runbook.

## 1. Implemented application

The phone-first application already has Today, Speak, Plan, Inbox and You navigation; onboarding, typed capture, bounded recorded/uploaded WAV, reviewed extraction, reverse-goal milestones, dependency-aware schedule strategies, focus and adaptive completion/delay proposals, local/DB-contract persistence, knowledge, learning/assessment/recall/audio, family, budgets, integration and privacy settings; installable manifest, icons and static-only PWA service worker. All workspaces create reviewable suggestions in one central canonical task engine. No automatic task approval or external action. HTML/JS is retained (no needless framework rewrite).

This phase added:
- Time-linked in-app schedule/deadline/recall reminders with persisted occurrence dismissal and review navigation. No OS/background push or automatic completion.
- Reviewed translation/transliteration versions preserving original/model output/user wording, deletable individually and via private-context reset.
- Official Sarvam language ID, transliteration and selected-source semantic ranking on EmbeddingGemma 2. One bounded request per action, no retained vector, no fabricated answer; local lexical fallback still identified separately.
- Reviewed Calendar updates of marked private Aariv events only, no attendee/recurring/foreign event writes. ETag conditional patch plus scoped receipt/accepted-state checks. Read-side Notion and Calendar changed item reconciliation enters usual task review.
- Local daily/session quota counts persist across adapter restarts, privacy-preserving hashed session identifier; separate persistent cloud SQL controls remain.
- Browser worker HTTPS allowlist and DNS-pinned public-IP CONNECT tunnel; fixture rejection of private/foreign destinations. OS-level isolation/runtime acceptance still required.
- Manual Cowork handoff (reviewed selected task JSON) without claiming an external API.
- Static PDF translation with bounded signed upload/export, exact matching page count and reviewed download; no layout fidelity claim. Separate operator-only managed Voice Agents SDK session with fixed version, explicit independent billing and no-tools approval, one durable daily reservation, bounded audio and safe transcript import. No SDK or service verification.
- Redacted consolidation checks, local and protected authenticated preview verification scripts, all credential requirements, acceptance audit and corrected bilingual controls.

Actual source provenance is in [SOURCE_REUSE.md](../SOURCE_REUSE.md): Hazlo capture/microphone, Retraza frontier, Reverse goal progress/diff and VaaniPlan timetable instructions are selective actual ports; overlapping behavior deduplicated, not wholesale repositories. Official Podcast Generator Apache WAV assembly/preset voice mapping source port. Existing code in those repositories was not modified. Organizer discussion is owner-reported; event-specific final eligibility and optional dependency licensing still require final review. No old keys/provider configuration imported.

## 2. Service integration status

| Service | As-built | Not yet established |
|---|---|---|
| Sarvam 105B | Strict structured goal/task/quote, coach and assessment contracts | Real 105B response, human fidelity and measured usage |
| Saaras | Short and bounded batch STT | Real accepted audio/transcript/segments |
| Bulbul | Explicit guidance, pace/preset voice, learning/audio | Actual audible speech, human script fidelity |
| Mayura / Translate | Text translation, language ID, transliteration, saved revisions and bounded text/static PDF document translation | Genuine language accuracy, signed job and layout review |
| Document AI | PNG/strict static 1-5 page PDF; reviewed page sources | Real job; general PDF scanner/layout support |
| Token Factory | Catalog plus selected-source EmbeddingGemma 2/105B roles | Real entitlement/route comparison/units |
| Prism/Dictate | Typed classification and raw/cleaned clip | Live labeled/speech QA |
| Voice Agents | Separate workspace deployment GET read-only; separately authorized bounded operator SDK session and reviewed user-only transcript import | SDK installation/contract acceptance, entitled sandbox app, live audio and hosted session |
| Content Studio | Separate rights-gated short preset dubbing job | Entitled real artifact and review |
| Cowork | Local reviewed manual export only | Actual entitled supported external action/handoff interface and receipt |
| Private beta | No API invented | Explicit permitted entitlement, event rule |
| Pipecat + LiveKit | Separate bounded Python components, install scripts, container, scoped one-turn grants | SDK compatible runtime, real RTC, cancellation/reconnect and partial transcript/conversation work |
| FamilyBridge / Tutor Starter | Reviewed family/grounded practice, shared action inbox, memory, semantic assessment | Exact named starter/source path not supplied/established; genuine transport/tutor evidence, not claimed external source integration |
| Podcast Generator | Actual Apache audio assembly port and source-linked per-segment generation | Full upstream job/orchestration/remote storage not imported; live audio and source review |
| Browser-Use | Actual CLI integration prepared, allowlist + proxy and approved model extraction | Installed CLI/Chromium and independently enforced runtime egress sandbox |
| Actual Budget | Official optional SDK adapter + signed separate worker, CSV/aggregate | SDK/account/runtime, actual ledger reconciliation and broader import |
| RAGFlow | Scoped documented REST retrieval and citation validation | Real service/dataset, ingestion/deletion and isolation |
| Notion | Scoped read/import, reviewed create, inbound reconciliation | Actual account, outgoing update/delete and automatic refresh/sync |
| Google Calendar | Scoped read/create and conditional marked-event update, inbound reconciliation | Real token/calendar; refresh/continuous sync and deletion not implemented |

No success provider receipt yet. The prior smoke failed before a provider response; its reservation remains, actual charge unknown. No additional request was made. See [capability matrix](../integrations/sarvam/SARVAM_CAPABILITY_MATRIX.md) and [integration register](../integrations/external/INTEGRATION_REGISTER.md).

## 3. V3 acceptance and package audit

56 AT: 3 fully locally verified (AT-06, AT-07, AT-55); 16 implemented awaiting genuine provider/account verification; 32 partial with evidence and exact gaps; 5 specifically blocked (AT-16, AT-30, AT-40, AT-45, AT-52). 24 IMP: 2 verified, 4 awaiting live, 18 partial. This is not a development-completion claim. Exact item-by-item scenarios, code and outstanding work in DEVELOPMENT_GAP_AUDIT.md and traceability.json. 107 JavaScript and 6 Python tests pass, 57 module checks, local HTTP, offline install and Vercel artifact pass. 100/100 generated plans validated. Actual Chrome launch blocked before browser tests; real mobile, mic/audio, provider and deployment not accepted.

Unfinished code scope (not merely credentials): general PDF admission and layout fidelity beyond bounded static PDF translation; dynamic/error localization and real accessibility QA; hosted managed Voice Agents conversation and real SDK acceptance (operator-only bounded session implemented); RTC partial streaming/reconnect; full external podcast job not incorporated (only real audio port), remote RAG ingestion/deletion and fuller Actual import; Notion outbound update/delete, OAuth token refresh/continuous sync and hosted sharing/revocation; optional OS/background reminders; 49-section detailed architecture template subheading validation. Audit explicitly identifies these and their safety/runtime prerequisites. No false "all complete".

## 4. Local verification (normal Windows terminal, project root)

    npm ci --offline --ignore-scripts --no-audit --no-fund
    npm run env:check
    npm test
    npm run build
    npm run docs
    npm run release:check
    npm run release:vercel
    python -m unittest discover -s integrations -p "test_*.py"
    npm run test:browser
    npm start

Open http://127.0.0.1:4173. User must run the browser harness outside the isolated execution process. On Android/iOS, hosted protected preview is required so the standard secure-context microphone/PWA works; do not expose the private loopback server. Try 320/390/768px, real touch/keyboard, language switch, onboarding, mic permission deny/allow/discard, local WAV decode, editable review, schedule/next action, recall reminder dismiss and reload, document/learning, family privacy, budget, and error/disabled states. Verify playback and content with consent only during live phase.

Optional separate runtimes: scripts/Install-OptionalIntegrations.ps1 -Component pipecat|livekit|browser|actual|managed-voice (actual also needs exact -ActualVersion matching server); scripts/Test-OptionalIntegrations.ps1 -Component selected. See services/README.md Docker/runtime and signed worker setup; no Python/Chromium/Actual/RAGFlow runtime inside Vercel functions. Use scoped short-lived grants rather than giving optional worker the entire root env. No automatic network or paid verification on startup/build.

## 5. Remaining owner decisions and credentials

No decision needed to run local deterministic functionality. Before protected preview, choose a durable authenticated identity plus transactional storage provider. Supabase Auth/Postgres with migration and tests is a prepared reference option, not provisioned. If you reject it, choose a managed Postgres/database + authentication service and authorize adapting cloud/store.mjs; require identical ownership, CAS, quota, leases, job, grant and receipt tests. No paid resource without consent. Choose private preview user identities, approval for protected Vercel preview, dedicated external sandbox accounts and separate worker hosts only for desired integrations. See CREDENTIALS.md for individual variables, source, scope, verification and billing. Users never need to paste credentials into chat.

## 6. GitHub synchronization and Vercel (after development review)

The existing local workspace is authoritative; no branch was pushed. Review git status --short and git diff --stat, then inspect all changed/new tracked source, license and docs. Verify git check-ignore .env .aariv-data/usage.json .vercel/output; never stage secrets, raw audio, private verification/browser snapshots, user data, runtime caches, or generated Vercel output. Use git remote -v privately to ensure the correct owner/destination and no embedded token. Confirm remote branch and divergent changes using git fetch and git log --oneline --left-right HEAD...origin/main. Do not overwrite remote history or force push. After owner authorizes publication, explicitly stage reviewed paths (not indiscriminate git add .), commit with accurate tested status, push a reviewed branch, open PR if needed and merge. Ensure prior reuse permission and transitive license/NOTICE inclusion before publication.

Vercel dashboard import the existing YellankiKaushik/Aarivv project or update the existing linked repo. Framework Other, root ., Node 24.x, install npm ci --offline --ignore-scripts --no-audit --no-fund, build npm run build:vercel, do not override custom .vercel/output. First deploy protected preview with actual account/auth/database and paid flags false. Reference migrations deployment/supabase/001_aariv_production.sql and 002_preview_verification.sql only if Supabase is chosen; otherwise adapt equivalent durable implementation. Configure only exact required server env in the Preview environment (see CREDENTIALS.md) and run actual two-user and DB integrity tests before enabling model access. Operator-only verification credentials remain in private local .env. Vercel CLI after owner authorizes and logs in: vercel link; npm run release:vercel; vercel deploy --prebuilt, then preview preflight and real security tests. Rollback procedure in docs/deployment/VERCEL_DEPLOYMENT.md. Do not deploy unrestricted live flags or push public incomplete code. Existing user-provided aarivv.vercel.app destination is not verified as this build.

## 7. Actual live phase (not executed)

First run npm run connectivity:check (non-billable DNS, TLS, HEAD only), privately inspect Indus current balance/history and reconcile historical reservation; never reset ledger just to bypass a cap. For protected preview, npm run verify:cloud -- preflight with private authorized account: health/auth/workspace schema/no provider usage change. After owner confirms live phase, choose one bounded provider command at a time, not a batch, and only after flag/balance/cap and current price/entitlement review. For flagship use an original permissioned WAV and npm run verify:flagship -- --file=PATH --lang=te-IN --confirm-paid --reconciled (interactive, max three deliberate core calls); then support document job only if budget permits, speak guidance, review execution and replan. For a separately authorized sandbox managed voice app, install and import-check the managed-voice component, inspect the committed app for no tools/hooks/telephony, then (only after separate workspace billing is confirmed) npm run verify:managed-voice -- --file=PATH --confirm-paid --confirm-no-tools. This is one 1-5s consented PCM clip, not hosted RTC acceptance. Operator profiles for text ID/translit/embedding can be executed separately only if valuable and authorized; no duplicate paid probes. Preserve private artifacts and record actual receipt, result schema, observed model metadata, time/usage and human language quality. See DEMO.md and docs/deployment/VERCEL_DEPLOYMENT.md. Provider errors must never count as successful integration.

Release and hackathon handoff require a genuinely usable protected deployment, real flagship journey, human/device acceptance, acknowledged limitations, exact commit, rollback and actual usage report. Local tests alone are not sufficient.
