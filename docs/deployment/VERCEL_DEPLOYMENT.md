# Vercel and Supabase deployment

Aariv is published at https://aarivv.vercel.app/; public landing availability is not current protected account acceptance. The candidate is prepared by the existing Vercel Build Output API v3 configuration, not a new project. [Owner activation](../release/OWNER_ACTIVATION.md) is the single authoritative sequence for publication, Auth, protected preview and review accounts.

## Build

```powershell
npm ci --offline
npm run release:vercel
```

The Vercel project build command is `npm run build:vercel`, Node 24. See [vercel.json](../../vercel.json). The artifact has a static allowlist, one protected Node function with route rewrites, no private specs/scripts/verification files or secrets. `/app` is guarded through the cloud client and authenticated API; `/login.html` is the hosted login; public `/` is synthetic. Locally `/login.html` redirects to manual /app and is not real Auth.

## Existing backend

Use existing Supabase project only. [SQL migrations](../../deployment/supabase/) contain 001 base schema, 003 RAGFlow receipts, 004 family shares, 006 realtime sessions; 002/005/007 are explicit preview verification resources. Prior actual 001/003/004/006 execution and representative Auth/schema/RPC/two-user checks are retained in [evidence](../evidence/manifest.md). Do not blindly apply migrations or rollback production; inspect exact current version, review changes/backup with owner. Existing auth membership is explicit; public signup is not the intended private access flow. No client-side service key or direct private table/RPC access.

Configure on existing Vercel Preview and Production separately: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, AARIV_SESSION_HMAC, exact AARIV_ORIGINS. Keep provider and connector flags false for first hosted acceptance. AARIV_EXTERNAL_OWNER_ID only for approved owner connectors; reviewer accounts separate. See [.env.example](../../.env.example) and [configuration reference](../guides/CREDENTIALS.md); retain existing values and limits, no environment bulk upload.

## Verify before production

After owner-reviewed publication and approved protected preview: configure AARIV_VERIFY_URL privately and optional private deployment bypass only if authorized, run protected synthetic two-user verifier as in [owner activation](../release/OWNER_ACTIVATION.md). Check exact hosted login/denial, CAS, account/tenant isolation, quota denial, family lifecycle and cleanup. Verify actual hosted candidate commit in Vercel dashboard. Do not expose owner password or bypass. Only if accepted, explicitly authorize production activation, then reviewer workflow; no deployment automatically performed.

## Runtimes and rollback

Vercel is HTTP and static frontend, not persistent Python/RTC, Chromium/Docker or Actual SDK runtime. [Separate services](../../services/README.md) and optional integration gates are distinct.

Document a known-good deployment, backup/retention and restore procedure before change. On incident disable live/connector/member privileges, revoke scoped sessions/grants, preserve quota/uncertain receipt records and minimal redacted evidence. Redeploy known-good approved commit through Vercel owner controls. Actual hosted restore/rollback time, production scale and monitoring remain unmeasured; rehearse using authorized synthetic preview only. [Runbooks](../runbooks/OPERATIONS.md). Historical deployment/repair narrative: [archive](../archive/VERCEL_DEPLOYMENT_HISTORY.md).
