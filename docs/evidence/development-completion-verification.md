# Development verification — 2026-12-26 IST

## Evidence (actual execution in local workspace)
- npm ci --offline --ignore-scripts --no-audit --no-fund: PASS, no dependency downloads required.
- npm test: **105/105 pass**, 0 failed, 0 skipped. All 92 existing tests retained. 12 new tests in tests/development.test.mjs plus one configuration test. The 100 generated DAG cases accepted 100/100 plans (3,000 input tasks); no overlap, missing task, or unmet scheduled prerequisite in that corpus. Existing named fixed, stale, replay and rejection tests retained.
- Python 3.11 unittest discovery under integrations: **4/4 pass** (all three existing retained, one restricted proxy adversarial test).
- npm run build: **56 JavaScript modules** syntax and browser source secret-pattern checks PASS.
- npm run release:check: actual loopback health 17.572 ms (one sample); 18 static assets and CSP/no-secret pattern checks, 7 private-path denials, safe session, consent, origin, disabled provider/connector and duplicate request denials PASS. externalRequests=0.
- npm run release:vercel: Build Output API v3 artifact, static allowlist, single Node24 protected dispatch and real local unconfigured HTTP 503 PASS. No hosted deployment.
- npm run env:check: PASS, no issues; all 49 names in one template/table, key/flags present as previously configured, optional groups off/unconfigured. Values never printed or modified. No credentials loaded by the tests.
- npm run docs: PASS: 49 architecture sections/218 subheadings indexed, 30 FR, 22 NFR, 56 AT, 24 IMP, 12 SV (11 + beta), 9 EXT classified. Actual paths verified by development-audit.mjs.
- npm run test:browser: **BLOCKED / not passed**. Launched installed Chromium with isolated temporary profile, exit 4294930433, Crashpad registration pipe ended 0x6D, crash server failed to launch; debug port never exposed, no UI/device verification. Browser harness expanded for reminder dismissal and locked new features; execute in normal Windows and Android/iOS. No live browser or audio verification in this turn.
- npm run verify:cloud -- preflight: only safe refusal exercised without loaded credentials; no hosted account or network attempt; actual authenticated preflight not run.
- Scheduler benchmark 50 synthetic tasks, 20 samples on same local Node 24.16.0 Windows process: min 0.3681 ms, median 0.5606 ms, max 1.5010 ms. Not live capture latency, production SLO, p95 or user time savings.
- No new paid candidate request, actual external write/read, provisioning, Git commit/push, public link verification or deployment executed. Historical single failed DNS reservation remains as-is; actual charge unknown. Successful provider returns 0. Fixture data is synthetic; no actual account entitlement inferred.

## New source evidence

| Source | Behavior | Test |
|---|---|---|
| src/orchestration.mjs, src/domain.mjs, public/app.mjs | Timed in-app accepted schedule/deadline/recall reminders, persistent occurrence dismissal, guarded task/focus navigation, reviewed family drafts with source/output/edit versions, deletion/privacy | development.test.mjs reminders and translations, existing restore/domain tests |
| api/connectors.mjs, cloud/connectors.mjs, server.mjs, public/workflows.mjs | Exact private Calendar update preview scoped to Aariv marker and task, version conditional PATCH, guests/recurrence denied, persisted uncertain action, accepted-cloud-state recheck. Linked Notion/Calendar imported updates become proposals, no local automatic mutation | development.test.mjs calendar 3 cases and remote reconcile; existing integration contract |
| api/sarvam.mjs, cloud/provider.mjs, src/intelligence.mjs, public/app.mjs, public/workflows.mjs | Sarvam text language ID, transliteration and one-batch selected-source EmbeddingGemma 2 ranking. Validate source/script, exact model/vector indices/dimension/norm, return scores only; no model-selected writes, automatic calls or stored vectors | development.test.mjs text and embeddings, static localized labels |
| api/sarvam.mjs | Hashed local session ledger counts persisted under existing file lock, backward-compatible previous-day/count schema, existing stop switch | development.test.mjs restart test, original budget/402 tests |
| integrations/browser_review.py | Bounded proxy for one approved HTTPS host, globally routable DNS pinned to connection, no path credentials or alternate hosts/ports, isolated Chromium profile; no direct login/write | integrations/test_bridge.py actual loopback denied CONNECT tests; real browser egress not verified |
| public/workflows.mjs, src/orchestration.mjs | Manual approved Cowork handoff JSON from only selected unfinished task, stale preview checked; no service API or receipt | development.test.mjs redaction/unfinished guard |
| scripts/env-config.mjs, scripts/verify-provider.mjs, scripts/verify-cloud.mjs, docs/guides/CREDENTIALS.md | Redacted paired-config/URL/role-key/secret validation; model probe profiles; opt-in protected preview non-model preflight; single 49-variable table | env.test.mjs, no-config preflight refusal, full artifact and static checks |
| scripts/milestone7-evidence.mjs, scripts/development-audit.mjs, scripts/generate-docs.mjs | V3 and mobile original unchanged; all original matrices indexed and explicit gaps, path validation | npm run docs |
| scripts/browser-check.mjs | Existing 10-workspace and five-tab device-width harness plus reminders and locked buttons | Syntax check; real browser startup blocked, not passed |

Current official contract references reviewed 2026-12-26:
- https://docs.sarvam.ai/api-reference/text/transliterate-text and https://docs.sarvam.ai/api-reference/text/identify-language: 1000 characters, distinct language/script codes and response fields; explicit separate calls.
- https://docs.sarvam.ai/api/token-factory/embeddings-api and https://docs.sarvam.ai/api/token-factory/models/embeddinggemma-2: OpenAI-compatible Bearer auth, embeddinggemma-2, float vectors (768), model-specific query/document prefixes. Default Aariv batch at most 8 selected lines, no persistent vector DB. Not a generated answer.
- https://developers.google.com/workspace/calendar/api/v3/reference and https://developers.google.com/workspace/calendar/api/guides/version-resources: conditional modification using If-Match; sendUpdates=none and exact scoped event; no guests.
- https://docs.sarvam.ai/api/getting-started/models and https://docs.sarvam.ai/api/token-factory/chat-completions: model IDs / V2 role routing; https://docs.sarvam.ai/creative/studio-overview: dashboard capabilities and separate dubbing API path.
- https://docs.sarvam.ai/managed-agents/overview and https://docs.sarvam.ai/changelog/2026/11/5: Managed Agents API is distinct from the described Cowork web/Slack sub-agent capability. No verified Cowork external action API, account or genuine receipt; manual export is not interoperability proof.
- https://github.com/sarvamai/sarvam-ai-cookbook: Apache-2.0 upstream examples, no specifically identified named FamilyBridge/Tutor Starter package in current public README. Existing licensed source ports unchanged; exact owner pins in SOURCE_REUSE.md.

Original SHA-256: V3 6c5a662854ec0b3a5db87182403e44ba3ec8e6d13ae0226600aeb6491a8c25fb; mobile 1efa474113f756f4be0f4f6ae93d4e9cb08cf3c46dc1bb0817516bdac8e957b7. Neither file changed.

## Final verification addendum - 2026-12-27 IST

Supersedes the initial run's totals above; prior results are preserved as historical evidence.

- `npm test`: **107/107 passed**, 0 failed/skipped (537.3368 ms); all 92 prior tests retained, 14 new development tests and one configuration test. Deterministic generated DAG corpus: 100/100, 3,000 input tasks.
- Python 3.11 discovery: **6/6 passed** (1.150 s); all three prior tests retained, restricted browser proxy and two managed-session tests added, including invalid short clip and uncertain cleanup refusal.
- `npm run env:check`: present, redacted, no issues. All 53 template variable names reconciled to the single credential register. Existing private flags and key unchanged, optional managed session off.
- `npm run docs`: verified current audit over all 49 template sections/218 subheadings; original V3 and mobile hashes above still identical. 56 AT: 3 fully locally verified, 16 awaiting live, 32 partial, 5 blocked. 24 IMP: 2 verified, 4 awaiting live, 18 partial.
- `npm run release:vercel`: 57 modules, Vercel Build Output API v3 and actual fail-closed local HTTP passed, zero external requests; no hosted deployment.
- `npm run release:check`: actual loopback health 17.7 ms (one sample); 18 static paths, seven private paths denied, cookie/CSRF/origin/consent/quota/disabled-provider gates passed; externalRequests=0, browserAcceptance=false, publicDeployment=false. Earlier same-day full test run measured 50 tasks x 20 scheduler samples min 0.2059, median 0.3080, max 1.3732 ms (local synthetic performance only).
- Added bounded static PDF translation to local/cloud provider adapters: signed upload/export, exact admitted media and equal page-count check, review download, durable scoped job and explicit approval. `api/sarvam.mjs`, `cloud/provider.mjs`, `public/workflows.mjs`, `scripts/verify-provider.mjs`, `scripts/verify-cloud.mjs`, `tests/development.test.mjs` are actual source/fixture evidence. Complex files and layout fidelity not accepted.
- Added `integrations/managed_voice.py`, `integrations/test_managed_voice.py`, `scripts/verify-managed-voice.mjs`, optional install/import-check, and user-only transcript import in `src/orchestration.mjs`/UI. Independent balance gate, committed app/version, operator no-tools approval, one persistent daily reservation, 1-5 s original audio, 18 s interaction cap, bounded SDK shutdown, no auto dispatch or retries. Injected SDK contract only; SDK installation/actual entitlement/audio/runtime unresolved. Operator-only local CLI, not hosted conversation.
- New optional provider profiles for PDF translation and managed voice. No genuine provider receipt or successful live request; no live smoke, account provisioning, remote write, push or deployment. No additional browser run claimed; prior Crashpad failure remains. Official Sarvam developer references were consulted for document translation and headless managed agent SDK; exact source boundaries in SARVAM_CAPABILITY_MATRIX.md.
