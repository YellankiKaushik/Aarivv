# Core release evidence and safe flagship recovery — 2026-12-27 IST

## Actual operator evidence (not rerun)

- Original 105B smoke: HTTP 200, 375 total tokens, 262 ms, all six task checks passed, preserved unchanged.
- Core release summary: `core-release-dca5d4d8-96db-48d9-9861-27fcd4948727.json` (SHA-256 `78483da2bc2aafcdaa331e1ed962255a44235dada024643d9ca179107963d938`). Notion and real desktop/mobile-width Chromium checks passed; extraction recovery uses a synthetic provider. Document AI intentionally deferred.
- Actual flagship evidence SHA-256 `665afbfd9466404d60c54084f407bb731dad3bbb241ce3ba682fdde89e21fffe`: Saaras v4 HTTP 200, schema-valid short English transcript, 300 ms; 105B HTTP 200, schema validated, two tasks, prompt 342/completion 77/total 419 tokens, 259 ms. The provider calls succeeded. The CLI stopped at invalid date/time before approval or Bulbul. Private transcript exists (66 characters; SHA-256 `b0718b817b4c817a9c3ec5a8e22bd1f6e283f138e59bb8234ead4e9c0a1953d6`); no normalized extraction/proposal or guidance artifact exists. The task values cannot be reconstructed from a count or receipt. Neither content nor provider identifiers are included in public evidence.
- Actual Notion synthetic round trip SHA-256 `38105f7bbb640c975e43b4bfb42ce9a66bee77d3fff40a2dafa938b0fd505362`: six approved checks verified, one page created, scoped read, durable create replay, reviewed update, incoming reconciliation, exact synthetic cleanup trashed. No Sarvam calls. Not a continuous bidirectional or hosted sync claim.
- Four private synthetic Chromium screenshots have valid PNG headers: one 1280x900 desktop Today, three 390x844 mobile Today/review/replan. Wrapper confirms actual Chromium desktop/mobile-width and WAV download PASS, extraction failure recovery PASS_SYNTHETIC_PROVIDER. Physical phone/mic, hosted HTTPS, live browser voice and human Telugu/Hindi fidelity remain unverified.
- Earlier actual Supabase two-user lifecycle, atomic quotas, isolation, family revocation, native PDFium, Pipecat SDK/health and Notion authentication remain valid. LiveKit 401/disabled. RAGFlow, Actual and Google Calendar deferred.

## Implemented and locally verified

`verify-flagship.mjs` now checks time input before any paid dispatch, retries invalid HH:MM up to five attempts with a documented Enter default, clamps past start to next minute, checks window expiry before guidance, and saves reviewed source, exact normalized extraction and receipt before prompting for planning. `flagship-checkpoint.mjs` validates private transcript and receipt, source-linked model tasks, canonical graph, checkpoint digest and original quota session; saved genuine audio is reusable without paid dispatch. No fabricated task recovery. Source values remain in ignored `.aariv-data/verification`, not Git or frontend. Recovery uses original session hash rather than opening a fresh quota bucket. Seven new fixture tests cover invalid YES/time, expired window, bounded retries, real-shaped legacy receipt without plan, quota/graph, digest/path denial, and saved guidance with zero requests. Full JavaScript regression: 206/206 pass; 97 module checks pass. Initial secret source scan: 209 candidates, 208 scanned, 1 old nonsecret template pending deletion, 0 current private tracked paths and no matches. Zero paid dispatch, no reinstalls, no changes to the request limit or credentials.

## One necessary operator action

Daily reservations 4/6 and original session 2/4; two remain in each. Confirm real balance privately, then in normal Windows terminal:

```powershell
npm run verify:flagship -- --resume=flagship-b97504b8-df54-4efd-b78c-3e8f5aa285be --confirm-paid --reconciled
```

Choose valid start/end or press Enter for defaults. Review retained transcript (edit only if needed), explicitly authorize one replacement 105B extraction, approve exact schedule, authorize one Bulbul request, listen to saved WAV, start/complete short focus, review and approve replan. No repeated Saaras, previous smoke, Notion or Chromium tests. If stopped after extraction or guidance, use the newly reported run ID for another resume, with only missing operations allowed by remaining limits. An interrupted write without recoverable validated artifact must be reconciled manually, not automatically retried. The workflow measures request counts, not account credits. No need to raise caps: two remaining calls suffice if successful. Additional paid document/translation/hosted verification must await separately authorized allowance. No deployment or synchronization yet; after successful flaghip, follow `docs/deployment/VERCEL_DEPLOYMENT.md` and exact protected preview synthetic lifecycle. No unrestricted public paid access.

## Completed subsequent resume (actual owner-run)

Private receipt SHA-256 `2f793375376d26854c01c5c090771b1e2c8c1d118412e6b78716314c46b2ee93`. Actual status `operator-verified-cli-workflow`: reused genuine transcript, HTTP 200 105B 419 tokens/332 ms two validated tasks, approved revision 1, HTTP 200 Bulbul 351 ms, valid 45,202-byte WAV, operator-confirmed listening, focus completion and reviewed revision 5 (one completed). Loaded saved checkpoint and validated canonical state without provider calls. Daily 6/6, original session 4/4; no further requests authorized; no repeat needed. Actual English CLI workflow only, not physical device, multilingual or hosted acceptance. Private audio, transcript, plan, state and raw receipt remain excluded.
