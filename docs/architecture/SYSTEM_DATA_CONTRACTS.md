# Data and interface contracts (as built)

## Cloud module contract (milestone 4 — prepared, not deployed)

`cloud/handler.mjs`: Node request/response dispatch with `/api/health` (config only; no DB or provider), `/api/auth/login`, `/api/auth/logout`, `/api/session`, `/api/workspace` GET and CAS POST, `/api/worker/arm`, `/api/worker/revoke` and three bounded `/api/worker/{transcribe,extract,speak}` POSTs. Existing provider connector paths retained incl `/api/learning/assess` and `/api/integrations/snapshot`. Same origin HTTPS, CSRF, verified session/member for ordinary routes; separate ordered bearer capability for workers. General cloud request bound 3.2 MB, workspace 900 KB validated snapshot, response 4 MB, function max 60 s. All identifiers derived from authenticated member; arbitrary submitted user IDs ignored. Provider/connector operations require explicit consent and unique UUID, durable admission before call, uncertainty retained. Generic error envelope includes code/message/correlation ID.

`cloud/store.mjs` implements private Auth/PostgREST RPC adapter. `deployment/supabase/001_aariv_production.sql`: private `members`, `sessions`, `workspaces`, `control`, `daily_usage`, `requests`, `leases`, `jobs`, `login_rate`, `external_receipts`, `worker_grants` tables prefixed `aariv_`. Separate revocable session hashes, workspace version, per-user lease, global atomic control lock, IST daily reservations, no direct app-client grants. Worker grant HMAC hash only, 240-second expiration, ordered allowed steps; job metadata scoped to user and cleared on privacy reset. User data snapshot contains existing domain schema, consent/language, accepted tasks/focus/history, knowledge/memory, learning, family and expense records; no credentials. Global quota counter intentionally survives member deletion; no private task text in provider traces. Prior actual existing Supabase schema/Auth/two-user, quota/job/revoke and cleanup verified. Actual hosted candidate, backup/retention and restore not assessed. `002_preview_verification.sql` rollback-only real DB verification prepared, not executed. Existing Supabase is the selected durable backend; no new project or alternative adapter approved. `public/cloud-client.mjs` serializes CAS saves, blocks stale edits after conflicts, permits private export; no cloud localStorage fallback.

Details, deployment and evidence: [milestone 4](../archive/FOURTH_MILESTONE_AS_BUILT.md), [Vercel](../deployment/VERCEL_DEPLOYMENT.md), [security](../security/SECURITY_AND_PRIVACY.md). Historical local contracts below apply only to local mode.

## Component register

| Component | Owns / interfaces | Boundaries |
|---|---|---|
| CMP-UI `public/app.mjs` | View navigation, capture lifecycle, draft fields, explicit consent/confirm, localStorage `aariv.v1.personal/demo` | Never receives provider key; escapes strings before HTML; no external writes |
| CMP-DOMAIN `src/domain.mjs` | `validateTasks`, `schedule`, `propose`, `approve`, `readyTasks`, `startFocus`, `pauseFocus`, `complete`, `validateState`, `moneyPaise`, `findEvidence` | Deterministic, no I/O; graph DAG, stable priority ordering and exact paise |
| CMP-HTTP `server.mjs` | Explicit static file allowlist, local session + CSRF + JSON body bounds and consent, HTTP envelopes | 127.0.0.1 binding, Host and Origin checks; no general proxy or public authentication |
| CMP-SARVAM `api/sarvam.mjs` | Fixed REST paths, validation, call reservation, redacted traces, document job scope | Key in server env only, no provider URL from user, bounded request and no retries |

## State schema 1

Task: `id`, `title`, nullable `duration` minutes, nullable `due` epoch milliseconds, priority 1/2/3, `dependsOn` IDs, status pending/active/paused/completed/deferred/blocked, source string/kind, category, nullable locked start/end, completed timestamp and actual focus milliseconds. Goal: ID/outcome/timestamp. Draft: unique ID, base revision, tasks, availability, candidate slots/unscheduled, reason. State: schema, revision, tasks, slots, unscheduled, immutable snapshots (30 retained), receipts (100 retained), focus start, docs, recall, expenses, memory, settings, checkins. Document: local ID, name, extracted or user-pasted text, optional page; retrieval line is relative to saved text, not PDF layout. Money in integer paise. Locale and availability fields are explicit; IST fixed. No cloud data store. On approve compare base revision, preserve completed/locked task object, revalidate DAG/fit and materialize one version. Reject leaves accepted state unchanged. Duplicate confirmation ID returns same state. Concurrent browser tabs detect higher revision but not a transactional database; not a multi-user app.

## HTTP routes

All paid-capable operations require POST JSON, same-origin cookie + CSRF token, `consent:true`, local Host, max 3.2 MB and server config. JSON success `{ok:true,data,correlationId,provider}` or `{ok:false,error:{code,message,correlationId}}`. No raw provider error. No provider calls on GET health/session.

| Route | Inputs | Output / validation |
|---|---|---|
| GET `/api/health` | None | Local liveness only |
| GET `/api/session` | Same-site | HTTP-only SameSite cookie, CSRF, redacted provider status |
| POST `/api/plan/extract` | raw, lang, day, goal | validated tasks/clarifications, exact source quote; reject malformed output |
| POST `/api/capture/transcribe` | base64 mono PCM WAV 16 kHz ≤30 s/2 MB, lang, mode | editable transcript, language |
| POST `/api/capture/dictate` | same audio, lang | original/cleaned transcript, degraded flag |
| POST `/api/plan/classify` | raw ≤2k chars | Prism intent/confidence, abstain at <.7, no auto route/write |
| POST `/api/speech/synthesize` | text ≤600, lang, approved pace | base64 WAV, model; UI explicit play |
| POST `/api/translate` | raw ≤1k, from/to | original and translated, number warning |
| POST `/api/documents/start` | PNG ≤1 MB/8M pixels, language | single-image parse job local opaque ID |
| POST `/api/documents/poll` | local ID, optional cancel | session scoped, up to 8 polls / 5 min, terminal text/page or status; cancel local only |

Errors: 400 invalid data; 403 consent/origin; 404 missing route/job; 408 timeout; 413 body; 415 content; 429 rate/budget; 502 upstream/schema; 503 disabled. Inference timeout 25s, no auto retry, conservative reservation. Polling fixed Sarvam endpoint (not signed URLs), no automatic retries. No real external writes; local confirmations only. `tests/domain.test.mjs`, `tests/api.test.mjs` cover subsets of contracts.
