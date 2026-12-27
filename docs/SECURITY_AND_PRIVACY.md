# Security and privacy

## Milestone 4 cloud target

The local mode below still applies. The separate Vercel handler adds HTTPS-only exact origins, HttpOnly/Secure/SameSite Strict cookie, HMAC CSRF, verified Auth UUID + revocable member sessions, server-only scoped durable store, CAS, persistent reservation and receipt SQL and per-user/global request caps; no anonymous fallback. SQL denies anon/authenticated table and RPC access. The database global stop defaults on and all membership paid/external defaults off. Test fixtures verify cross-instance handler behavior, not a real deployed database. Reset clears private workspace and job/worker grants; operator must assess backups and upstream retention separately. Actual connector account access owner-scoped, signed worker read-only. Browser automation public egress not safe/accepted. No secrets in artifact or logs by design; real preview identity, RLS, security and privacy review, durable backup/restore, provider retention and browser tests remain mandatory. Details: [as-built](FOURTH_MILESTONE_AS_BUILT.md), [deployment](../VERCEL_DEPLOYMENT.md), `deployment/supabase/002_preview_verification.sql` (unexecuted on hosted DB). The owner has not selected a durable provider; no local persistence masquerades as production.

## Local mode (historical and still applicable to loopback)

**Scope:** one local browser, one local server; not a public or authenticated SaaS. Browser data can be accessed by anyone with that browser profile. Do not expose loopback service through a proxy. No account isolation beyond browser origin/profile and separate demo storage. No public release until durable quota, proper server identity/authorization, HTTPS and security acceptance. Provider retention and billing are not independently verified.

| Control | Current implementation and evidence | Remaining |
|---|---|---|
| SEC-01 | `.env` ignored, fixed allowlist excludes private files, redacted traces; AT-42 local HTTP and source pattern scan | Full secret scanner for Git/deployment |
| SEC-02 | HttpOnly same-site cookie, CSRF, local-only host checks; document job owner scoped | Multi-tenant auth/RLS not implemented |
| SEC-03 | Live disabled until key+balance flag; disk request reservation with exclusive file lock, cap/concurrency, no retries, persisted 402/401/403 stop; AT-41 | Actual credit-unit reconciliation, multi-instance durable authorization/quota for public access |
| SEC-04 | Escaping user strings, CSP, body/WAV/PNG bounds and PNG checksum/required chunks, no arbitrary URL/HTML rendering; AT-03/21/42 | Browser XSS testing, robust PDF/image decoding, streaming response cap |
| SEC-05 | Review draft/version confirm, exact ID, no external send/bank action; AT-09/10 | Connected execution not implemented |
| SEC-06 | Explicit processing consent; no audio stored by server; local export/delete and linked source cleanup | Audit full deletion of all derived fields, provider retention policy, backups |
| SEC-07 | Runtime model validation, exact source quote, DAG; Prism is advisory only; AT-05/07/19 | Real multilingual evaluations |
| SEC-08 | No third-party package dependencies; source/asset registry, lockfile | Organizer clearance/public license, full source audits and CI |
| SEC-09 | Mic only on click, no autoplay, text fallback, native controls, reduced-motion CSS | Actual permission, audio, mobile and keyboard acceptance |
| SEC-10 | Exact paise, confirm local expense, no real transactions; local family alias/draft, no send, manual recall | Receipt extraction and live connected workflows not enabled |

Trust boundaries: browser -> same origin HTTP -> Sarvam HTTPS (fixed endpoint); localStorage contains user records (no secrets); `.aariv-data` contains day/count only; upstream document IDs in process memory. Origin/Host and session protect API from browser cross-origin misuse, not malicious programs on the local machine. STRIDE: spoofing (session+CSRF), tampering (validation/version guard), repudiation (receipt/history, limited), information disclosure (key server-only, escape, no raw logs), DoS (body cap/rate/timeout), elevation (no remote side-effect tools). User can export or reset current workspace; original media transient; local parsed text saved only after manual confirmation. Browser storage clearing can cause loss. Public data not sent or shared by default.
