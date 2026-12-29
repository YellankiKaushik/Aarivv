# Development closure sprint — observed verification

Date 2026-12-27 IST. All new external response contracts use fixtures or an original synthetic file. There was no authorized live call, no hosted database, no external service runtime connection, no publication, and no new deployed URL in this sprint.

| Gate | Result / scope |
|---|---|
| Focused closure / development test batch | 33/33 pass in the first combined batch; final closure-only batch 21/21 pass, including new closure tests and existing generated DAG corpus (100 plans, 3,000 inputs). |
| Final full JavaScript regression | 128/128 pass, 0 fail, 0 skip; 564.9298 ms reported by Node. Preserves all 107 existing tests. |
| Python regression | 8/8 pass in 1.178 s, 6 prior preserved, 2 new realtime event/cancellation tests. Injected SDK-like fixture, not installed RTC SDK. |
| Build and Vercel output | 65 JS modules checked; browser secret pattern scan and allowlist; protected Build Output API v3 artifact/handler import/rewrite/private-denial/fail-closed checks passed. |
| Actual local HTTP release gate | PASS, health 18.03 ms, 18 static paths and CSP checks, seven denied private/source paths, session cookie and cross-site deny, consent and provider-off gate, duplicate request denial; externalRequests=0. |
| Redacted env validation | issues=[]; private file present, no credential value printed or altered. New optional names in consolidated template only. |
| Actual visual browser/phone | Attempted after final UI changes: Chromium terminated before CDP with exit 4294930433, Crashpad registration pipe ended 0x6D, crash server failed to launch. No browser/mobile visual or microphone acceptance. New render-level tests cover seven auxiliary workspaces in three languages and both connector states, not actual browser interaction. |
| Actual Sarvam / Notion / RAGFlow / Actual / Google / RTC | Not run. All external response shapes, signed service calls and mutation receipts exercised with synthetic fixtures. No genuine success receipt or charge claim. |
| Hosted migrations | SQL 003/004 prepared; rollback-only SQL 005 prepared, not executed. Protected DB/runtime prerequisite remains. |
| Original V3 | SHA-256 6c5a662854ec0b3a5db87182403e44ba3ec8e6d13ae0226600aeb6491a8c25fb; unchanged. |

Tests specifically exercise revoked/foreign access, exact selected source matching, denied provider calls when locked, reviewed Notion title changes and conflict, RAGFlow list/parse/status/confirmed retry/delete/dedupe, exact-byte upload and absence-confirmed delete recovery, Actual account or transaction identity/reconciliation, Google refresh expiry and revocation, hosted share scoping, realtime local cancellation/partial/final, original JPEG/TIFF structural admission, ordered document block evidence, quote-bound podcast dialogue and voice allowlist, source-language localization and actual HTTP route consent. Read [closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) for remaining implementation gaps and owner prerequisites. Pool of provider-credit count remains untouched by this sprint. Runtime verification is deliberately not inferred from an HTTP fixture or Vercel artifact.

Official references used for adapter contracts: Sarvam Document AI parse response format (https://docs.sarvam.ai/doc-ai/parse/response-format), Sarvam official realtime Python SDK documentation, official Sarvam Cookbook pinned source in SOURCE_REUSE.md, Notion developer API update/retrieve page endpoints, Google OAuth token and revoke endpoints, RAGFlow HTTP retrieval/document lifecycle and official Actual Budget JavaScript API. Source pins/license notices in SOURCE_REUSE.md and THIRD_PARTY_NOTICES.md.
