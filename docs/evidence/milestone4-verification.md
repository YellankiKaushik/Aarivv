# Milestone 4 — observed verification (2026-12-26 IST)

## Actual executed checks

| Check | Observed result |
|---|---|
| Baseline | 60/60 existing JavaScript tests passed before milestone 4 changes; existing 3 Python tests retained |
| Offline install | `npm ci --offline --ignore-scripts --no-audit --no-fund` exit 0, up to date in 863 ms; base project dependency-free |
| Final JavaScript regression | `npm test`: **72/72 pass**, 0 fail/cancel/skip/todo, 429.2816 ms; 12 tests added, original 60 retained |
| Python | `python -m unittest discover -s integrations -p 'test_*.py'` **3/3 OK**, 0.531 s; bridge tests only, optional SDKs not installed |
| Build | `npm run build` and final `npm run release:vercel` checked 42 JavaScript modules plus browser secret-pattern checks; syntax and artifact checks PASS |
| Loopback HTTP | `npm run release:check` PASS, health 15.148 ms, 12 static paths and CSP, 7 private paths denied, safe cookie/cross-site denial, origin/consent/provider-off gates, duplicate ID denied, 0 external requests; publicDeployment=false/browserAcceptance=false |
| Vercel output | `npm run release:vercel` PASS: Build Output API v3 static allowlist and single Node 24 protected function; actual imported handler and rewrite HTTP test, private paths excluded, unconfigured HTTP fail-closed, zero remote requests; no actual Vercel builder or deployed URL |
| Deterministic scheduler | 50 tasks × 20 runs, Node 24.16.0, this Windows host: min 0.1788 ms, median 0.4072 ms, max 2.0737 ms. Local timing only; no user efficiency or provider latency claim |
| Browser | `npm run test:browser` exit 1: isolated Chromium exit 4294930433, Crashpad `TransactNamedPipe: The pipe has been ended (0x6D)`, crash server failed to launch. No actual desktop/mobile/mic/audio/keyboard visual acceptance |
| Nonbillable connectivity | `npm run connectivity:check` exit 1: DNS ENOTFOUND for `api.sarvam.ai`, `api.vercel.com`, `registry.npmjs.org`; TLS and HTTP not attempted. paidProbe=false each |
| Source specification | Actual checked unchanged SHA-256 `6c5a662854ec0b3a5db87182403e44ba3ec8e6d13ae0226600aeb6491a8c25fb` — see actual machine-generated hash in `docs/development/traceability.json` and release gate output. |

## Verification boundary by feature

- `tests/cloud.test.mjs`: actual HTTP across separate server instances, shared **in-memory test fixture only** for Auth/Postgres; session, membership, cross-origin/CSRF, isolation, CAS, scopes, duplicate, quota, cross-instance job metadata, kill switch, short worker capability. Does not execute SQL, does not test real identity provider. `deployment/supabase/002_preview_verification.sql` prepared rollback-only, not run. No cloud database was created; owner deferred provider choice.
- `tests/actual-service.test.mjs`: local signed service HTTP/replay guard/validated aggregate with injected synthetic SDK result; no actual Actual account or SDK installation. `tests/pdf.test.mjs` original bytes and multipage output contract; no real Sarvam extraction. `tests/intelligence.test.mjs` reviewed semantic and scoped Notion/Calendar read fixtures; no real model or connector receipt. `tests/api.test.mjs` verifies durable stop on document polling 402 using synthetic response.
- Vercel CLI installed, `.vercel/project.json` absent; account/project/hosting not linked. Network failure prevented remote builder and deployment. No DB or paid service provisioned. No push, public deployment, production URL or rollback drill. Artifacts ready locally; do not call it a hosted application.
- `npm run docs`: 30 FR, 22 NFR, 12 SV, 9 EXT, 56 AT, 24 IMP; 49 Part II sections and 218 subsections indexed. AT counts 2 verified, 13 awaiting live, 36 partial, 5 blocked. IMP 2 verified, 4 awaiting live, 18 partial. No complete FR or genuine live workflow accepted.

## Actual Sarvam usage report

**Zero new live calls in milestone 4; zero genuine successful provider responses across recorded development.** Previous explicit authorized 105B attempt `15bfae7f-3018-444d-a36a-db9b5574e152` returned local `network_error` after 37 ms, provider ID/usage null, one local reservation retained; actual billed credits unknown. Owner reported ~1,500 credits, not independently verified. Prior private flags/key were configured; no private values captured or exposed. Do not repeat calls until actual account and failed reservation are reconciled, DNS works, and explicit budget is enabled. `verify:cloud` is a manual protected one-profile path, not an executed live verification. No actual calls for Saaras, Bulbul, Translate, Document AI, Token Factory, Prism, Dictate, Voice Agents, Content Studio or Cowork. Fixtures are not Sarvam usage receipts.

## Remaining release prerequisites

Owner selects durable backend; configure private Auth/DB test accounts and run real SQL/isolation/quotas; connect protected preview and verify real desktop/mobile/browser (including denied mic, playback and reload), prove flagship live journey within credit caps and human language accuracy, actual authorized integrations, account-specific pricing/entitlements, privacy/backup/restore/rollback, licenses and organizer reuse approval for any reuse. No live provider request, external write, production promotion or publication until permitted and safety gates pass.
