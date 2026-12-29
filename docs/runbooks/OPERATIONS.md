# Local runbooks

Owner/operator: project owner. Run from Aariv folder; never print secrets. Targets are recovery plans not measured SLA. After recovery run `npm run build`, `npm test` and verify synthetic local flow before trying a paid call.

| ID | Trigger | Safe recovery and verification |
|---|---|---|
| RB-01 | Live disabled/401/403 | Confirm key presence privately, Indus entitlement, configured flags; restart local server. Never paste key; one deliberate probe only after account check. |
| RB-02 | Low/uncertain credits/402 | Disable `SARVAM_LIVE_ENABLED`; reconcile reserved counts and actual Indus usage. No auto refund/top-up. Preserve reserve; owner confirms next budget. |
| RB-03 | 429/timeout/network | Do not retry automatically; preserve plan, use manual route. Check DNS/service reachability and wait, then owner authorizes fresh bounded probe. |
| RB-04 | Invalid audio/image/document | Re-record short clip or authorized single PNG within bounds; cancel/discard, typed fallback. Stop poll; upstream job may continue. |
| RB-05 | Schema/evidence failure | Reject proposal; edit manual task. Inspect only safe correlation/status; do not store raw response or weaken validator. |
| RB-06 | Cycle/stale approval | Resolve dependencies or re-read current state; regenerate draft and inspect diff; no retry of unknown external writes. |
| RB-07 | Storage corruption | Export intact workspace first, restore validated schema-1 JSON in separate demo/profile; compare counts and IDs. Reset only with explicit consent. |
| RB-08 | Exposure/injection/privacy incident | Stop live, revoke/rotate key in Indus, preserve minimal redacted evidence and remove private data under owner scope. Retest. |
| RB-09 | Local server/deployment failure | Use normal owner terminal `npm start`, check `http://localhost:4173/api/health`; do not change network/security settings to expose it. Public landing exists; protected candidate verification is separate. |
| RB-10 | Entitlement/deadline | Record blocker in status/traceability, cut unverified integration from release flags, keep core honest. Verify organizer process and owner authorization. |

## Protected hosted preview operations (candidate acceptance pending)

Follow [docs/deployment/VERCEL_DEPLOYMENT.md](../deployment/VERCEL_DEPLOYMENT.md) for exact commands for the existing Supabase backend. Health is config-only and has no paid probes; verify actual authenticated storage separately. A denied/uncertain receipt must not be retried automatically. Stop database control, disable paid flags for account members and in provider environment, revoke worker grants and rotate compromised private secrets before rolling back an actual hosted deployment. Never erase quota/uncertain receipt records to resume. Production rollback and real DB restore rehearse on dedicated preview; retention/recovery values TBD. The public Vercel origin exists; no current candidate hosted incident/restore measurement.
