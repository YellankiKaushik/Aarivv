# Aariv environment audit — 2026-12-27 IST

> Historical snapshot. For current decisions and verification scope, see [release status](../release/STATUS.md) and [owner activation](../release/OWNER_ACTIVATION.md). Do not execute obsolete paid or deployment commands.

Scope: configuration and credential readiness, not a new feature or release-completion sprint. The authoritative per-variable register is [CREDENTIALS.md](../guides/CREDENTIALS.md); owner actions are in [ENVIRONMENT_ACTIVATION_CHECKLIST.md](../release/OWNER_ACTIVATION.md).

## Discovery and local result

Reviewed actual local HTTP server, cloud handler/config/auth/storage/provider/connector/RTC modules, Sarvam adapters, Calendar OAuth and Actual/RAGFlow/Notion adapters, Python workers, PowerShell activation/owner scripts, browser and document processes, Dockerfiles/compose, package scripts, Vercel build/runtime config, .env, .env.example, .gitignore and documentation. Source-name inventory used tracked and unignored candidate source (113 files in final source-name scan, excluding vendored bundles, tests and generated files), direct environment access, indirect key arrays, child-process allowlists, Docker ENV/ARG and compose interpolation; resolved aliases and false positives. AARIV_SNAPSHOT is a protocol output marker; LibreOffice UserInstallation is a command option, not an env var. Tests' fixture-only names are not configuration. No private values printed.

| Measurement | Actual result |
|---|---|
| Application, integration, operator, platform names | 78 (61 template declarations + 17 nonpersistent/legacy/platform inputs) |
| Inherited OS/tool names | 14 (Windows aliases counted once), **92 total** |
| Docker build arguments | 3, counted separately |
| Root env files | .env and .env.example only |
| Active declarations | 61 / 61, identical name sets |
| Populated / blank private declarations | 30 / 31 (includes flags and defaults, not 30 separate keys) |
| Duplicate declarations / undeclared template variables | 0 / 0 |
| Conflicting process overrides | 0 detected |
| Individually verified Vercel assignments | 0; Preview UNVERIFIED, Production UNVERIFIED |
| Provider requests in this audit | 0; no paid or authentication replay |

Used Node parseEnv, the actual supabaseKeys/cloudConfig/LiveKit validators, and read-only Sarvam budget inspection. Presence and format are distinct from genuine service authentication.

## Exact local discrepancies

- Supabase URL, modern publishable/secret roles and independent session HMAC format passed. Raw cloudConfig(local) failed because AARIV_ORIGINS and system origins are absent locally; with the exact approved production origin supplied **in memory only**, cloudConfig passed. Loopback local server does not need cloud origin.
- AARIV_EXTERNAL_OWNER_ID blank. It is the shared connector owner allowlist, **not** required for sign-in. Hosted shared connectors require authenticated owner UUID plus external-enabled member permission and connector config. Basic login must authenticate with an enabled aariv_members row. No owner account/membership existence inferred.
- Sarvam secret present/non-whitespace; local live and balance flags true from earlier authorization. Current IST-day reservation count 6/6; original flagship session 4/4. Reservation counts are not credits, tokens or rupees. Actual remaining grant and hosted durable quota unknown. Do not clear ledger, raise caps or run paid calls. Hosted paid flags must be false during authentication acceptance; Vercel settings unknown.
- Notion gate true, key nonblank/non-whitespace, data-source UUID shape valid, title mapping present and previous genuine scoped read/sync passed. Current credentials not reauthenticated.
- LiveKit WSS origin, key shape, secret length/no spaces valid; previous genuine HTTP 401 means auth failed, gate false. Matching credentials must pass read-only authentication before enablement; embedded RTC gateway variables blank. No automatic changes.
- Google Calendar ID present but both OAuth options absent; gate false. Corrected env:check so Calendar ID alone no longer advertises configured status. Added cloud.hostedConfigReady separately from key presence. No runtime provider changes.
- Other optional credential groups off/blank (RAGFlow, Actual, Voice Agents, dubbing, RTC), verification-only variables do not need permanent values. No malformed populated values found by checked formats; legacy Supabase aliases absent, modern keys preferred. No key removed.

## Source-to-service configuration evidence

| Service / capability | Credential and runtime contract | Current actual status |
|---|---|---|
| Sarvam 105B | Shared SARVAM_API_KEY, both flags and 6/4 caps; documented model route | Prior genuine HTTP 200 schema-valid extraction; English flagship preserved. |
| Saaras and Bulbul | Same key, explicit transcription/audio request | Prior genuine HTTP 200 both, correct short English transcript and listened valid WAV; actual multilingual/device/realtime not proven. |
| Mayura / Translate | Same key, bounded translation and reviewed translation job | Adapter and local contracts; genuine access unverified. |
| Document AI | Same key, bounded safe extraction/job; native PDFium preparation | Prior native PDFium PASS; genuine provider extraction/entitlement unverified. |
| Token Factory | Existing key for supported model/vector routes; public catalog not privilege proof | Catalog/embedding contracts; actual access not independently verified beyond 105B. |
| Prism | Existing key, typed intent/abstain | Contract only; live unverified. |
| Dictate | Existing key, documented clip recognition/cleaned workflow | Contract only; live unverified. |
| Voice Agents | Separate VOICE_AGENTS_* workspace authorization; selected status, operator SDK, pinned app/version, independent balance/session gate | Absent/disabled; separate entitlement/account and explicit session scope. |
| Content Studio | Model key for supported dubbing; SARVAM_DUBBING_ENABLED and rights/cost approval | Adapter; disabled, entitlement and live output unverified. |
| Cowork/private beta | No verified public entitled API or supported credential | Manual handoff only; no speculative key. |
| Supabase Auth / PostgreSQL | SUPABASE_URL, modern 2 keys or legacy alternatives, AARIV_SESSION_HMAC, HTTPS origins, enabled membership | Earlier genuine migration state including 003, synthetic Auth, persistence, isolation, quota/jobs and family tests passed. Owner/hosted assignment unverified. |
| Notion | NOTION_* and hosted owner UUID/external member authorization | Prior genuine authenticated create/read/update/reconciliation/duplicate prevention/cleanup PASS. Local enabled; hosted auth unverified. |
| LiveKit | LIVEKIT_* trio + gate; hosted AARIV_RTC_WORKER_* | SDK/health PASS, actual credential HTTP 401; disabled. |
| Pipecat + Sarvam | Private worker, one-use AARIV_WORKER_URL/TOKEN; hosted independent RTC signing gateway; Sarvam key | Prior SDK/worker health PASS, actual media/RTC not verified; no extra Pipecat key. |
| RAGFlow | Instance URL, key, dataset; separate mutations gate, owner scope | Missing/disabled; separate runtime, native knowledge remains. |
| Actual Budget | Server/password, budget/account IDs, currency INR, optional encryption secret, compatible SDK; hosted separate signed worker | Missing/disabled; native expenses remain. Raw Actual keys not for Vercel. |
| Google Calendar | Calendar ID plus access token OR complete refresh trio | ID only, disabled; local scheduler remains. |
| Browser-Use | Reviewed HTTPS target, isolated Docker runtime, generated BU_* child values | Reviewed snapshot path/fixtures; actual isolation/egress pending; no separate model key or proven general 105B Browser-Use agent. |
| Podcast Generator / learning / recall | Existing Sarvam 105B/Bulbul if explicitly used; cookbook WAV assembly, native learning | Native/reused component; no separate credential; genuine full podcast unverified, previous Bulbul guidance only. |
| FamilyBridge / Tutor Starter / family / memory | Native shared workflow, Supabase, authorized model calls | Native verified subset; exact upstream identity/interoperability unresolved. No invented credentials. |
| Vercel / workers | Protected server-side environment, durable quotas/member flags, signed gateway/service credentials | Previous public health syntax/config route; actual Preview/Production assignments and login unverified. |

## Hosted authentication diagnosis

Earlier actual public health: HTTP 200, configured=true, mode=cloud, paidProbe=false, databaseChecked=false. Unsigned workspace denied and login rendered. This confirms routes and a syntactically accepted configuration group at that time, not individual assignments, Supabase connection or valid authorized user. Prior direct shell DNS to Supabase and Vercel failed ENOTFOUND; prior CLI inspection timed out. In this audit Vercel dashboard redirected to Login; no metadata, runtime logs or owner-account inspection accessible. Both environments UNVERIFIED. No secrets downloaded.

Exact cause of production sign-in rejection not established. Candidate causes include invalid owner credentials/confirmation, missing/disabled membership, project/key mismatch, stale/mis-scoped deployment, or backend service error; hypotheses, not findings. Local missing origin is not proof of missing Vercel origins. Missing external UUID does not block basic sign-in.

Existing Repair-AarivHosting.ps1 privately prompts the owner email/password and checks Auth/membership; creation/repair requires explicit interactive consent. Enabled membership, paid disabled initially; connector requires external permission and exact external UUID. No account mutations, password reset or billing changes performed.

## Security and corrections

- Existing .gitignore excludes .env variants except sanitized root .env.example, .aariv-data, private user data/documents/audio, .vercel, caches/logs/venvs/builds, private key files. Dry-run git check-ignore confirmed representative exclusions and public template not ignored. Final read-only source audit scanned 214/214 candidate files, zero violations, zero staged added/changed blobs, zero tracked private paths/pending private removals. Available Git history 250 blobs / three sanitized templates, zero current secret bytes/credential-pattern hits or private historical paths. Limited to locally available refs/reflogs and candidate files, not remote-only history or external logs. No rotation indicated by this scan; rotate if independent exposure discovered. Use ignored directories for all private uploads.
- .env unchanged. .env.example remains sanitized 61 assignments, now clarifies OAuth, cloud origin, hosted vs local scope, transient keys and platform/legacy inputs. Existing .gitignore sufficient; unchanged.
- Updated scripts/env-config.mjs diagnoses Calendar OAuth and hosted-cloud configuration accurately; tests/env.test.mjs adds two fixtures. Updated scripts/activation-checklist.mjs to validate/report 92-row register without values. Six targeted env tests pass; env:check zero reported enabled-group format issues, hostedConfigReady false; env:activation 92 rows / 61 template / 30 populated / zero overrides.
- No full regression, build, paid calls, runtime installs, migration reapplication, publication or deployment performed (out of scope). Local loopback environment READY; Vercel UNVERIFIED; hosted auth NOT READY/owner verification pending; core local configuration present/formatted but paid allowance exhausted; all integrations not configured; comprehensive genuine/live and hosted tests NOT READY. Offline/fixture testing available.
