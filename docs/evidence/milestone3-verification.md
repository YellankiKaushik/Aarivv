# Milestone 3 — measured verification, 2026-12-26 IST

## Actual local results

| Check | Observed result |
|---|---|
| Baseline | 41/41 existing Node tests passed before changes |
| `npm ci --offline` | Exit 0, audited 1 package, npm reported 0 vulnerabilities in base project; optional SDKs absent/unassessed |
| `npm run build` | Exit 0, 23 JS modules syntax-checked and browser-source key patterns checked |
| `npm test` | Exit 0, 57/57 passes, 0 fail, 0 skipped, 460.2377 ms reported total; all original 41 preserved |
| AT-53 scheduler | 50 deterministic tasks × 20 runs, Node 24.16.0/Windows local host: min 0.2044 ms, median 0.3060 ms, max 0.7589 ms. No live timing or savings measured |
| `npm run release:check` | PASS, actual loopback health (26.622 ms), 12 static paths CSP/key-pattern, 7 private paths denied, cookie/cross-site session, consent/origin/provider-off gates and duplicate IDs. External requests 0; publicDeployment=false; browserAcceptance=false |
| Python standard-library unit tests | 3/3 passed, 0.582 s: local HTTP review/caps/CSRF, input and browser URL bounds, cancel after STT prevents extraction. Synthetic provider fixture only |
| Python source syntax | AST parse all 6 integration Python files; optional SDK imports not verified |
| PowerShell scripts | Parser check passed, no live or install script executed |
| Git / spec preservation | `git diff --check` no whitespace errors (LF/CRLF warnings); `.env`, `.env.livekit`, `.aariv-data` ignored; no tracked private env files; V3 SHA-256 `6c5a662854ec0b3a5db87182403e44ba3ec8e6d13ae0226600aeb6491a8c25fb` unchanged |
| V3 index | `npm run docs`: 49 sections, 218 subsections, 30 FR, 22 NFR, 12 SV, 9 EXT, 56 AT, 24 IMP; see generated per-item classifications |

## Actual authorized live attempt (not a live success)

Private key present, both Sarvam live and confirmed-balance flags enabled. Owner reported approximately 1,500 credits and authorized sparing verification. Ran `npm run smoke:live` once, exit 1. Redacted exact trace:

```json
{"result":"failed","code":"network_error","message":"Could not reach Sarvam. No automatic retry; reserved request remains counted.","trace":[{"id":"15bfae7f-3018-444d-a36a-db9b5574e152","model":"sarvam-105b","operation":"/v2/chat/completions","status":"network_error","providerId":null,"usage":null,"elapsedMs":37}]}
```

`model` here is the **requested** model, not provider-confirmed metadata. Direct Node DNS lookup of `api.sarvam.ai`, npm registry and PyPI returned `ENOTFOUND`. No provider response, provider usage, actual model metadata, authentication result or entitlement verified. One local paid-candidate reservation retained; exact credit charge unknown (no receipt). No further provider attempts, top-up, or external writes. Nothing in this milestone's fixtures constitutes a live response. The new Content Studio opt-in remains disabled; no creative job initiated.

## Browser and infrastructure failure evidence

- `npm run test:browser`: isolated Chromium process exited 4294930433, Crashpad `TransactNamedPipe: pipe ended (0x6D); crash server failed to launch, self-terminating`. Prior Edge CDP `Page.navigate` timed out. No DOM journey, desktop/mobile visual, keyboard, actual microphone or playback acceptance. New test harness is ready to run in a normal session.
- Started actual provider-off isolated server on `127.0.0.1:4174`. Browser in-app and native Chrome could not reach listener (`ERR_CONNECTION_TIMED_OUT`); closed dedicated tab and process. In-process local HTTP checks do pass. This is not hosted deployment evidence.
- Python 3.11.9 present; `pipecat`, `livekit`, `browser_use`, `fastapi` absent. npm/PyPI DNS prevented resolving and installing optional packages, no validated transitive dependency/license set. Docker CLI 29.9.2 present; Linux Engine daemon named pipe absent. Actual SDK not installed; RAGFlow/Notion/Calendar/Actual and managed Voice Agents accounts not configured/verified. No real RTC room, managed session, Browser Use run, actual account synchronization, production backend or public URL.

## Acceptance interpretation

The 57 Node tests and 3 Python tests establish **local unit, contract and HTTP** evidence, not 60 accepted product requirements. The two fully local AT classifications are AT-06/07 (deterministic missing/ambiguous duration and prerequisite graph). Browser, human language fidelity, genuine calls, multi-user public security, live integration and actual deployment remain release gates. No full FR or public release is claimed.

## Final PDF follow-up (supersedes earlier build/test timings)

`npm run docs`, `npm run build` and `npm test` after restricted static single-page PDF support: 26 JS modules, **59/59 Node tests** (442.451 ms), 0 fail, 0 skipped. Scheduler samples 50×20: min 0.1789 ms, median 0.2939 ms, max 0.7533 ms. `npm run release:check` PASS, same 12 static/7 private paths, health 24.221 ms, zero external requests, V3 SHA unchanged. `node scripts/new-test-pdf.mjs` generated authorized original local fixture `.aariv-data/verification/aariv-notice.pdf` (647 bytes), re-read and admitted as one page. Local tests verify actual bytes, MIME, fixture result page and explicit review; malformed/active/oversize file rejection before reservation. No live PDF call, no browser acceptance. AT-20 now awaiting live verification; 56 AT counts: 2 verified, 12 awaiting live, 37 partial, 5 blocked. Earlier 57-test pass remains valid historical evidence.

## Final memory edit verification (latest)

Explicit inline memory editing updates only future editable suggestions, rejects invalid/stale edits, preserves accepted tasks, and deletion removes future influence. Added 1 automated regression. Final `npm run docs`, `npm run build` (26 JS), `npm test`: **60/60** pass, 0 fail/skip, 324.6884 ms. 50-task ×20 scheduler: min 0.1077 ms, median 0.1531 ms, max 0.4539 ms. `npm run release:check` PASS, health 15.129 ms, zero external requests, original V3 hash unchanged. Prior 3/3 Python tests unchanged. Real browser/memory acceptance not run. AT/IMP classification counts unchanged from PDF follow-up.
