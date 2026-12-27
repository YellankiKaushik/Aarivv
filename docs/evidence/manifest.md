# Evidence manifest (2026-12-26 IST)

| Evidence | Command / mode | Result |
|---|---|---|
| Source audit | Authorized GitHub connector, pinned main hashes and excerpts | Four owner repos inspected, 13 external refs inspected; no imports; clone DNS blocked |
| First local checks | `npm install --package-lock-only --offline --ignore-scripts --no-audit --no-fund`; `npm run build`; `npm test` | 19/19 passing, 197.67 ms reported test duration |
| Second local checks | `npm run build`; `npm test`; `npm ci --offline --ignore-scripts --no-audit --no-fund` | 22/22 passing, 380.44 ms reported test duration; install reported up to date |
| AT-53 second run | 50 synthetic tasks, 20 Node runs | min 0.1761 ms, median 0.2877 ms, max 0.7978 ms on this host; not live provider latency |
| Actual HTTP | In-process local test `tests/api.test.mjs` AT-42 | GET app, session, cross-origin deny, consent deny, disabled provider 503, `.env` 404 |
| Server startup | `npm run dev` | Reported 127.0.0.1:4173 listener; separate in-app browser and PowerShell HTTP could not reach it (connection timeout). Browser acceptance not run. |
| Sarvam | Official docs and fixture tests | No authorized live calls. Zero credits consumed by this development work; no actual balance verification. |
| Traceability generation | `npm run docs` | Initial failure on Unicode em-dash separator, corrected parser; indexed 49 sections, 218 subsections, 30 FR, 22 NFR, 12 SV, 9 EXT, 56 AT. |
| Final hardening checks | `npm run build`; `npm test` | 9 JS modules checked. 23/23 tests passed; 294.45 ms reported test duration. PNG checksum test initially caught invalid fixture, regenerated actual valid PNG and reran. 402 stop persistence and exclusive usage ledger lock added. |
| AT-53 final run | 50 synthetic tasks, 20 Node runs | min 0.1086 ms, median 0.1993 ms, max 0.6509 ms on this host; no inference latency or efficacy measurement. |
| Explicit live smoke guard | `npm run smoke:live` | Refused before outbound request: key/live/balance settings absent. Correct fail-closed behavior, no vendor probe. |
| Integrated local regression | `npm run build`; `npm test` after final integrated workflow test | **24/24 passed**; 313.46 ms reported test suite duration. WF-01/02/03 actual local HTTP with injected synthetic Sarvam response: transcript → structured draft → deterministic schedule → explicit approve → focus completion → versioned revision → JSON round-trip. No live provider/browser claim. AT-53 50 tasks ×20 min 0.1079 ms, median 0.1804 ms, max 0.5073 ms. |

No Git commit, hosted preview, screenshot, mic/audio human review, public submission, or vendor receipt exists. Exact current source paths are in traceability. Final run output to be appended after final changes.

## Milestone 2 (2026-12-26 IST)

| Evidence | Command / mode | Result |
|---|---|---|
| Baseline regression | `npm test` | 24/24 baseline pass before change |
| Offline install | `npm ci --offline --ignore-scripts --no-audit --no-fund` | Up to date, no new dependency required |
| Extended testing | `npm test` | 37/37 passing after fixing ESM relative import; 302.79 ms test duration. 13 added tests, original 24 unchanged. External providers injected as synthetic contract fixtures; actual local HTTP checks for connector approval, consent and duplicate ID. |
| Syntax/secret check | `npm run build` | 17 JS modules checked; no browser secret pattern detected |
| Scheduler | AT-53 fixed synthetic 50 tasks, 20 samples | min 0.1125 ms, median 0.1882 ms, max 0.5386 ms, Node v24.16.0, this Windows host; actual provider latency/savings unmeasured |
| Browser attempt | `npm run test:browser` | Chrome exit 4294930433; Crashpad registration pipe ended (0x6D), crash server failed to launch. Actual browser checks not executed. |
| Live gate | `npm run smoke:live` | Key present, private enable and balance flags false. Refused before dispatch; zero paid requests and no claimed live verification. Owner reported approx. 1,500 credit balance; not independently confirmed. |
| Source spec | SHA-256 & `npm run docs` | Identical source hash, 49 sections, 218 subsections, 30 FR, 22 NFR, 12 SV, 9 EXT, 56 AT, 24 IMP. Full detailed acceptance remains open. |
| Additional AT-48/49 fixtures | `npm test` | Bounded batch and separate document translation lifecycle, signed URL validation and scoped job tests. Final **41/41** passed (306.30 ms), 17 new tests and existing 24 preserved. No genuine provider call. |
| Final scheduler sample | Node v24, 50 tasks x20 | min 0.1072 ms, median 0.1814 ms, max 0.5562 ms; no live efficiency claim. |
| Alternative browser attempt | Isolated Edge; direct and app-only CDP relay | Debug socket connected, `Page.navigate` timed out in both cases. No desktop/mobile DOM or visual acceptance. |

## Milestone 3 (current)

[Measured verification and exact redacted live failure](milestone3-verification.md): 57/57 Node and 3/3 Python passes, 23 JS module checks, local HTTP release gate pass, one authorized failed Sarvam DNS smoke with one reservation, no provider receipt/usage, no live success. Browser/mobile and optional SDKs blocked. Historical rows above are not current status.

Final PDF follow-up: 59/59 Node tests, 26 JS checks, local release gate PASS; original 647-byte static PDF fixture admitted and synthetic multipart/result/page-reviewed action checks passed. No provider request for this test. See [final evidence](milestone3-verification.md).

Latest memory edit follow-up: 60/60 Node tests, 26 JS checks, local HTTP release gate PASS; no calls. See [final evidence](milestone3-verification.md).

## Milestone 4 current evidence

[Measured verification](milestone4-verification.md): 72/72 JS, 3/3 Python, 42 JS module checks, loopback HTTP and Vercel artifact gate PASS. V3 unchanged. Real DB, Vercel remote deployment, browser/mobile and provider verification blocked/not run. No new paid call, external action, publication or hosted URL. Actual test results and fixture boundaries recorded. See [as-built](../FOURTH_MILESTONE_AS_BUILT.md), [Vercel](../../VERCEL_DEPLOYMENT.md), [traceability](../TRACEABILITY.md). Historical entries remain observations at those points.

## Mobile-first milestone

[Actual verification](mobile-milestone-verification.md): 77/77 JS, 3/3 Python, 47 syntax checks, local and Vercel artifact release gates PASS. Source V3 unchanged; attached supplementary file transfer failed DNS. Single env and local UI/PWA/strategy expansion implemented. Browser and upstream DNS blocked; no new paid calls, no legacy source import or deployment.

## Current execution phase

[Actual verification](execution-phase-verification.md): final 92/92 JavaScript, 3/3 Python, 53 syntax checks, 18 static paths/local HTTP and Vercel artifact gates PASS. Actual pinned source ports from four owner repos and Sarvam Podcast Generator audio assembly/preset mapping; V3 unchanged and full supplemental plan read. Browser and provider network remain blocked in isolation; no new paid calls or remote deployment.

## Development completion phase
[Actual measured evidence](development-completion-verification.md): 107/107 JavaScript, 6/6 Python, 57 syntax checks, 100/100 generated DAG plan acceptance (3000 inputs), 18 static paths and local HTTP/Vercel fail-closed artifact gate pass; redacted config pass. Chromium failed before UI; no live model call or verified remote account/deployment. [Consolidated handoff](../DEVELOPMENT_HANDOFF.md), [source-linked V3 gap audit](../DEVELOPMENT_GAP_AUDIT.md), [credentials](../CREDENTIALS.md).

## Development closure sprint
[Actual verification](closure-sprint-verification.md): 128/128 JS, 8/8 Python, 65 module checks; actual local HTTP and Vercel artifact pass; no paid, hosted or live external integration results. See [closure register](../DEVELOPMENT_CLOSURE_REGISTER.md).
