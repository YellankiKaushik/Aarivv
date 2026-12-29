# Milestone 4 — production target, as implemented (2026-12-26 IST)

> Historical snapshot. For current decisions and verification scope, see [release status](../release/STATUS.md) and [owner activation](../release/OWNER_ACTIVATION.md). Do not execute obsolete paid or deployment commands.

This is an engineering handoff, not a release certificate. Original V3 unchanged. Deployment platform selected by owner: Vercel. Durable provider decision deferred by owner; local operation independent of Supabase. The prepared cloud adapter uses Supabase Auth/Postgres, but no account or paid resource created. Earlier independent implementation and prior-code restriction preserved.

## Actual runtime topology

```text
Browser (original UI, no secret) ── HTTPS ── Vercel static + Node dispatch
                                           ├── Auth + allowlist, session, CSRF
                                           ├── Durable store contract / private SQL
                                           ├── Sarvam fixed endpoints (explicit consent and quota)
                                           ├── Notion / Calendar / RAGFlow scoped REST
                                           └── signed HTTPS ── Actual read-only service
Optional private Pipecat / LiveKit / Browser Use worker ── scoped token ── dispatch
Local mode: separate loopback Node server + browser local store + local quota file
```

| Component | Implementation | Verification and constraint |
|---|---|---|
| Static + serverless artifact | `vercel.json`, `scripts/build-vercel.mjs`, `scripts/check-vercel-output.mjs` | Actual generated output and handler import, route rewrite, safe paths and unconfigured fail-closed HTTP; real Vercel builder/host not run |
| Authentication | `cloud/config.mjs`, `cloud/store.mjs`, `cloud/handler.mjs`, `public/login.*` | Real HTTP tests with fixture identity backend; Auth API contract; explicit membership, revocable session, exact origin, CSRF; actual Auth account not tested |
| Durable workspace | `cloud/store.mjs`, `deployment/supabase/001_aariv_production.sql`, `public/cloud-client.mjs` | CAS, user-specific state, no localStorage or in-memory storage fallback in cloud, conflict/export and reset fixtures; real SQL not executed |
| Usage/admission | `cloud/provider.mjs`, `api/sarvam.mjs`, SQL | Per-user single-flight, daily IST global/user atomic reservation, persistent stopped switch, scope, trace without raw text or secret; fixture tests across distinct handlers; real DB and billing pending |
| Connector operations | `cloud/connectors.mjs`, `api/connectors.mjs`, `public/app.mjs` | Explicit external owner, exact reviewed payload against accepted workspace, durable receipt, bounded Calendar day/Notion parent import; real accounts absent, no automatic sync or remote update/delete |
| Document | `src/pdf-admission.mjs`, `api/sarvam.mjs`, `src/orchestration.mjs`, `public/app.mjs` | Static classic-xref PDF 1–5 pages <=1 MB, reject active/encrypted/incremental or unsupported structure, stable page-linked editable extraction; real provider unavailable and other PDF formats rejected |
| Learning | `src/intelligence.mjs`, `api/sarvam.mjs`, `public/workflows.mjs` | Explicit semantic assessment with exact quote validation, reviewed due-date change; keyword rubric remains deterministic alternative; no live model/human assessment |
| Worker grant | `cloud/handler.mjs`, SQL, `integrations/aariv_bridge.py`, UI | One 4-minute token; voice ordered transcribe/extract/optional speak; browser only extract; no task writes or ordinary auth; fixture scope/revoke tests; no actual SDK room/worker |
| Actual | `services/actual-service.mjs`, `services/actual.Dockerfile`, `cloud/actual-service-client.mjs` | Signed read-only bounded request/replay guard, aggregate only; signed local service HTTP fixture; missing official SDK/server credentials, no real sync |
| Provider verification | `scripts/check-connectivity.mjs`, `scripts/verify-cloud.mjs`, `.env.example` | Nonbillable DNS/TLS/HEAD; authenticated one operation per explicit confirmation; no automatic retries or startup inference; DNS blocked here |

## Lifecycle and isolation

Login requires private credentials plus allowlisted Auth UUID and an expiring revocable session. Only server service role can call private database RPCs; authenticated and anonymous roles have no app table/RPC grants. Every ordinary operation verifies Auth, member and session before obtaining workspace identity; POST also exact HTTPS origin and CSRF. The worker bearer is separately scoped and HMAC-hashed, not a session token. Durable CAS prevents overwriting another revision under a stale version; a failed save blocks further cloud edits until export/reload. A reset writes an empty validated state and clears job and worker metadata transactionally. Existing receipt counts survive deletion (global budget intentionally not personal memory). Auth token max one hour; account removal/session revocation via operator; no refresh token in browser. No cross-user family network. User-controlled export can contain personal data; do not publish exports. Provider retention and managed DB backups not assessed.

For API use, only explicit consent plus unique UUID, membership and authorized live flags admit a request. The database locks the global control row for reservation; receipt records endure function restarts and prevent same-ID replay. Lease two minutes exceeds the configured function deadline; a stale/uncertain outcome is not retried automatically. Paid candidate limits count reservations, not provider credit units. Multiple upstream calls within documented job lifecycle can have a separate tariff; review provider pricing. Polling bounded and scoped, job metadata durable. The owner must not deploy independent live databases for one shared key without shared quota control. Fixture tests assert JavaScript adapter behavior, not correctness of a real Postgres execution. The rollback-only SQL test requires two real synthetic auth users on an empty preview project.

## Integration boundaries and honest gaps

- Voice-to-action, planning, focus, documents, learning, family reminders and expenses share the same source-linked task inbox/approval/scheduling system. Manual path remains usable offline; none of the actual multilingual Sarvam journey has been verified live. Pipecat/LiveKit are bounded turn transports, not continuous full streaming or barge-in acceptance.
- Notion/Calendar actual documented requests implemented; import is explicit and first bounded page only; create is reviewed, task-specific and server-validated. Not a fully bidirectional scheduler, connector credentials limited to one explicit owner. RAGFlow is a scoped REST adapter to existing dataset, not stand-alone RAGFlow hosting.
- FamilyBridge, Tutor Starter and Podcast Generator code was not imported. Existing independent functionality remains independently labeled. Browser Use read-only snapshot is not safe for public automation until hardened redirect/subresource egress isolation is tested. Actual SDK and worker Docker images unbuilt; no external services installed/provisioned.
- No verified Sarvam product response. Cowork/private beta require documented entitled access. Voice Agents managed status only; Content Studio dubbing separate consent/entitlement. No credit usage inferred from fixtures or network error. No production claims based on mock Auth/Postgres/provider responses.
- English/Hindi/Telugu static control coverage expanded, not fully translated dynamic validation/assistant text or human language QA. Local browser harness still blocked (Chrome Crashpad); desktop/mobile/mic/audio real acceptance not complete. PDF intentionally conservative, source extraction not a general sanitizer or layout-preserving renderer.
- Owner does not currently want to choose Supabase. No account creation required for local mode. Cloud store still requires the prepared adapter or a separately implemented compatible replacement; no insecure process-memory/file fallback. Free/authorized infrastructure, actual DB/RLS, account isolation, backup/restore, hosted browser, abuse test, live credits, license/event eligibility and deployment are release prerequisites.

Full route/DB contracts: [system contracts](../architecture/SYSTEM_DATA_CONTRACTS.md). Actual evidence: [milestone 4 verification](../evidence/milestone4-verification.md). [Vercel instructions](../deployment/VERCEL_DEPLOYMENT.md), [services](../../services/README.md), [traceability](../development/TRACEABILITY.md). All FR/SV/EXT/AT/IMP rows kept; 2 AT verified, 13 awaiting live, 36 partial, 5 blocked. No full FR release-complete.

Receipt workflow extension: reviewed document text can suggest an expense only if a single explicit INR total is unambiguous (exact paise, source page/line, explicit abstention on conflict). `src/intelligence.mjs receiptDraft` and `public/app.mjs` fill editable expense fields, never insert ledger records before existing expense confirmation. Fixture regression passes; no actual OCR or browser verification. English/Hindi/Telugu controls added, locale regression initially identified missing Line translation, fixed and reran. Final 72/72 JavaScript tests, 429.2816 ms; all original 60 preserved. Final local health 15.148ms and Vercel artifact gate PASS, 42 modules; 0 external requests. Scheduler min .1788 median .4072 max 2.0737 ms. Acceptance classes remain unchanged, AT-29 partial.
