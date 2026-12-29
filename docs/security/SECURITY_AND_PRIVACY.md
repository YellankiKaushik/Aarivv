# Security and privacy

Read the public [disclosure policy](../../SECURITY.md), [current release status](../release/STATUS.md) and [operations runbooks](../runbooks/OPERATIONS.md). The actual local browser and generated cloud security model are distinct. Prior existing Supabase schema/Auth/two-user checks are genuine bounded evidence; current protected hosted acceptance, retention and restore are separate. No production security certification.

## Trust boundaries

**Local:** one loopback server and one browser origin/profile, anonymous manual mode. Browser localStorage is private to the profile but not a substitute for authenticated multi-tenancy. Do not expose through a public proxy. Review mode overrides provider/connectors to off. Recording is explicitly permission-gated and local media transient until selected; no automatic inference.

**Hosted:** Vercel protected Node handler, exact HTTPS origins, verified Supabase Auth user and enabled member, Secure/HttpOnly/SameSite Strict session and CSRF, private server-only store and SQL/RPC scope, CAS revision, durable global/member quota, request/job/worker grants and external receipts. App-client grants denied for private data. No local-storage fallback for hosted confidential data. Reviewer marker/expiry and private-only route allowlist, no owner credentials, paid or external privileges. Actual reviewer activation requires protected hosted proof and explicit owner authorization.

**Provider and connectors:** exact adapter-owned endpoints, selected minimum needed input, explicit consent, validation, bounded request/timeout, no retries after uncertainty; owner-approved scoped mutations and no automated payment/send. Worker grants short, signed, revocable; Browser-Use restricted isolated runtime only. No raw provider reasoning or secrets in diagnostic logs.

| Control | Implementation / evidence | Remaining |
|---|---|---|
| SEC-01 Secrets | Ignored environment, private specs excluded from Git/Docker, source and deployment artifact scans, fixed static allowlist | Owner dashboard/log/rotation and staged scan before release |
| SEC-02 Identity and scope | Same-origin/CSRF, hosted verified session/member, private DB RPC, reviewer expiry, prior real two-user scope and cloud fixtures | Current protected hosted login/RLS/isolation and revocation |
| SEC-03 Usage | Local exclusive reservation, persistent cloud quota/lease/request IDs, explicit balance/flags, no automatic retry | Real remaining credit reconciliation, hosted gate and service entitlement |
| SEC-04 Input | Bounded JSON, audio/PDF/image/ZIP admission, CSP/escaped rendering, provider schema guards | Physical format coverage, external egress validation and hosted penetration review |
| SEC-05 Approval | Candidate revision binding, preview/confirm/reject, exact external receipts, owner-only connectors | Hosted lost-response and reviewed novel external operation |
| SEC-06 Privacy | Opt-in memory, selected data, transient media, export/delete/reset, scoped job/worker cleanup | Actual backups, provider retention, hosted recovery/delete policy |
| SEC-07 AI | Model output treated as untrusted, exact source quote/provenance, typed rejection/abstain, deterministic tasks | Novel multilingual and human fidelity |
| SEC-08 Supply chain | No base package dependencies; pinned optional sources/assets, retained MIT/Apache texts, actual source checks | Owner redistribution licensing/organizer eligibility, optional resolved runtime review |
| SEC-09 Accessibility | Explicit mic permission/cancel/typed fallback, native focus, genuine responsive desktop/mobile-width Chromium | Physical devices, screen reader, installation and locale fidelity |
| SEC-10 Personal data and money | Integer-paise confirmed ledger, draft family messages, no funds moved/no actual sends | Novel consented receipt OCR, authorized hosted family scope |

Threat model: spoofing (member/session/origin), tampering (validation/CAS), repudiation (scoped receipts), disclosure (server-only keys, escaped rendering, redacted logs), DoS (admission/caps/timeouts), escalation (explicit privileges and restricted worker scope). User can export private data, remove opted-in memory and reset reviewed context; device storage clearing may lose local work. Upstream/backup retention and automated production monitoring are not asserted without evidence.
