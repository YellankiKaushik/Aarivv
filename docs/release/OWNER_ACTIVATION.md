# Definitive owner activation checklist

This is the only current operator sequence. Preserve the existing Supabase/Vercel projects, private configuration and successful English flagship/Notion/Supabase evidence. No action here is automatic. Use normal owner Windows PowerShell, project root, and check each result before proceeding. Do not share secret values, enable quotas for a reviewer, invent an entitlement or retry uncertain dispatch. [Configuration variable reference](../guides/CREDENTIALS.md); [current status](STATUS.md).

## P0 — Publish and verify the essential release (nonbillable)

1. **Licensing and review.** Confirm organizer reuse/eligibility and the owner's own redistribution license decision. See [provenance](../SOURCE_REUSE.md) and [notices](../../THIRD_PARTY_NOTICES.md). Do not add a license without owner decision. Review optional runtime licenses before redistribution.
2. **Local candidate.** Run the [verification commands](../testing/TESTING_AND_EVALUATION.md); review the migration map, source scan and diffs. GitHub main was read-only matched to local base c91cd2933f62cce0fd153917f2299f2b70d29521 at closure.
3. **Owner-approved publication only.** Fetch/read latest main in the normal owner environment; if it moved, reconcile explicitly, never reset local work or force-push. Select an unused review branch. These commands are manual, not executed by the engineering closure:

```powershell
git status --short --branch
git fetch origin main
git log --oneline --left-right HEAD...origin/main
git diff --stat
git switch -c repository-closure-review
git add -A
git diff --cached --stat
git diff --cached --check
node scripts/release-source-check.mjs
git commit -m "Organize Aariv repository and harden reproducible release verification"
git push -u origin repository-closure-review
```

Inspect staged renames, new docs, exclusions and exact candidate before commit; stop if unexpected files, remote changes or security violations. Owner-only review/merge. No push was performed in this task.

4. **Existing Supabase** ([dashboard](https://supabase.com/dashboard)): verify retained project and existing owner membership, schema/migrations and private Auth. Essential server names: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY (legacy aliases supported), AARIV_SESSION_HMAC, AARIV_ORIGINS. Prior real schema/Auth/two-user isolation and migration verification retained; no new project. Do not blindly rerun migration scripts. For an actual failed owner login only, use the interactive scoped diagnostic:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Repair-AarivHosting.ps1
```

It asks for the owned account; read-only diagnosis first and explicit confirmation before scoped repair/new identity. Do not create a duplicate owner or change an existing password. An external connector owner ID (AARIV_EXTERNAL_OWNER_ID) is required only for authorized owner connectors, not ordinary sign-in. Verify actual account membership privately. No provider expense. If schema or credential denial, stop and inspect existing project and server-only assignments.

5. **Vercel** ([dashboard](https://vercel.com/dashboard)): existing Aarivv project, Node 24 build, retain existing credential assignments. Set exact approved HTTPS origin(s); keep SARVAM_LIVE_ENABLED=false, SARVAM_CREDIT_BALANCE_CONFIRMED=false, SARVAM_REALTIME_ENABLED=false, SARVAM_DUBBING_ENABLED=false and all optional connector/runtime flags false for security acceptance. Preserve existing numerical limits. Build and manually deploy approved branch to protected preview; see [deployment guide](../deployment/VERCEL_DEPLOYMENT.md). Verify health, public demo, unsigned denial and protected login. A health response does not prove Auth/DB.

6. **Actual hosted verification**: set AARIV_VERIFY_URL privately to exact protected Aarivv preview HTTPS origin. AARIV_VERCEL_BYPASS optional only if authorized protection requires it, never share with reviewer. Explicitly approve temporary synthetic account writes and cleanup, then:

```powershell
node --env-file-if-exists=.env scripts/verify-protected-preview.mjs --confirm-synthetic
```

Expected: two isolated synthetic accounts, actual Auth, scoped storage/CAS, denial of paid/external routes, family revoke, cleanup, private redacted receipt. If any step fails, inspect correlation and exact private synthetic journal, no blind retry/deletion. No Sarvam charge. Only then approve production activation/rollback separately.

7. **Reviewer access**: public landing/demo needs no account. For full hosted app, after verifying the current hosted policy and authorized reviewer-accessible HTTPS origin, create a separate expiring nonbillable identity:

```powershell
.\scripts\New-ReviewerAccount.ps1 -HostedOrigin 'https://aarivv.vercel.app'
```

Use actual approved origin if different. Owner types CREATE and supplies unique reviewer-only password privately. Expected: separate fresh workspace, paid/external false, login and denied realtime confirmed, 24-hour expiry; share only private alias/password with authorized reviewer. No owner secret or bypass. After review replace RUN_UUID with exact private run identifier:

```powershell
node --env-file-if-exists=.env scripts/reviewer-account.mjs revoke --confirm-reviewer-revoke RUN_UUID
```

If uncertain, reconcile the exact marker in the private receipt; never delete arbitrary Auth users. No provider charge.

## P1 — Novel Sarvam verification only when authorized

Existing English Saaras–105B–Bulbul flagship passed genuinely; **do not repeat it**. Dashboard: [Sarvam Indus](https://indus.sarvam.ai/), [API docs](https://docs.sarvam.ai/api/getting-started/models). Confirm actual available balance, account permissions and existing day/session reservations independently. Required names: SARVAM_API_KEY, SARVAM_LIVE_ENABLED, SARVAM_CREDIT_BALANCE_CONFIRMED, SARVAM_DAILY_CALL_LIMIT, SARVAM_SESSION_CALL_LIMIT. Retain existing values/limits; never regenerate, reset or increase. Each command is a separate deliberate potentially billable operation and requires explicit owner approval; no batch script. Use fictional/original consented fixtures and review results.

| Remaining capability | Exact approved command / expected result |
|---|---|
| Mayura | `npm run verify:provider -- mayura --lang=hi-IN --confirm-paid` — translated note preserves meaning/numbers, human review |
| Translate | `npm run verify:provider -- translate --lang=te-IN --confirm-paid` — review meaning and numeric preservation |
| Language identification | `npm run verify:provider -- identify --confirm-paid` — typed supported language response |
| Transliteration | `npm run verify:provider -- transliterate --confirm-paid` — review script and numerals |
| Document AI | If fixture absent: `node scripts/new-test-pdf.mjs`; `npm run verify:provider -- document --lang=en-IN --file=.aariv-data/verification/aariv-notice.pdf --confirm-paid` — known-job bounded polls and reviewed exact ordered pages, no job replay. Use separate admitted original receipt later if approved |
| Dictate | `npm run verify:provider -- dictate --lang=en-IN --file=ORIGINAL_WAV --confirm-paid` — distinct raw and cleaned transcript |
| Prism | `npm run verify:provider -- prism --confirm-paid` — typed choice/abstain, human labeled example |
| Token Factory/embedding | `npm run verify:provider -- embedding --confirm-paid` — selected-source ranking and exact citations vs lexical baseline; catalog/105B already retained |
| Regional Saaras | `npm run verify:provider -- saaras --lang=hi-IN --file=ORIGINAL_HINDI_WAV --confirm-paid`; separately replace with te-IN and genuine Telugu WAV — human transcript/names/dates/code-mix review |
| Regional Bulbul | `npm run verify:provider -- bulbul --lang=hi-IN --confirm-paid`; separately te-IN — listen to original output, compare pronunciation |
| Source audio/podcast | Workspace Learning: select fictional sources, review exact script, approve one novel Bulbul segment at a time, locally assemble/play. Optional authorized 105B dialogue uses the reviewed proposal path; no automatic TTS or full background pipeline |

Replace placeholders with approved local paths. On 401/403 validate authorization privately; 402 reconcile balance; 429/timeout preserve existing state/reservation, do not auto-retry; provider_schema review error and do not weaken validation. Provider card/call metadata not response content goes into ignored private evidence. Ordinary access does not establish realtime/voice agent/dubbing/private-beta entitlement.

## P2 — Optional connectors and runtime access

For each, keep flags off until exact scope is approved. No new service provisioned by this work; inspect existing accounts first.

| Service / status | Configuration and shortest safe setup | Verification and safety |
|---|---|---|
| Notion — prior genuine reviewed roundtrip | [My integrations](https://www.notion.so/my-integrations), existing authorized connection, dedicated data source shared with integration. NOTION_API_KEY, NOTION_DATA_SOURCE_ID, NOTION_TITLE_PROPERTY, NOTION_ENABLED, AARIV_EXTERNAL_OWNER_ID on owner-only hosted scope | Retain genuine create/read/replay/update/reconciliation/cleanup receipt. Do not repeat automatically; test hosted scope only when authorized. No reviewer access; remote writes only on explicit preview/confirmation |
| Calendar — credentials | [Google Cloud Console](https://console.cloud.google.com/) enable Calendar API, consent/test user, Desktop OAuth client and dedicated calendar. GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_CALENDAR_ID, blank GOOGLE_OAUTH_REFRESH_TOKEN; do not overwrite prior token | `npm run calendar:authorize -- --confirm-calendar-oauth`. Review loopback PKCE consent. Expected private refresh token installation, then separate reviewed read and approved event write. No provider charge, external OAuth authorization required; do not invite guests or sync automatically. On refusal verify redirect, account, calendar scope privately |
| RAGFlow — credentials/runtime | Authorized RAGFlow instance and dataset/API key in instance dashboard. RAGFLOW_URL (HTTPS for hosted), RAGFLOW_API_KEY, RAGFLOW_DATASET_ID, RAGFLOW_ENABLED; RAGFLOW_MUTATIONS_ENABLED=false initially | Review dedicated selected-source retrieval, exact citations; synthetic upload/parse/delete only separately approved. Service costs may apply. Unavailable dataset or mismatch: no alternate general PDF mapping |
| Actual Budget — runtime/account | Existing authorized [Actual Budget](https://actualbudget.org/) instance, compatible SDK, dedicated INR test budget/account. ACTUAL_SERVER_URL, ACTUAL_PASSWORD, ACTUAL_SYNC_ID, ACTUAL_ACCOUNT_ID, ACTUAL_CURRENCY, optional ACTUAL_ENCRYPTION_PASSWORD; ACTUAL_ENABLED. Hosted signed worker: ACTUAL_SERVICE_URL, ACTUAL_SERVICE_TOKEN, ACTUAL_SERVICE_ENABLED | `npm run actual:service`; inspect [worker guide](../../services/README.md). Read-only aggregate then explicitly reviewed simple-expense import. Do not connect bank or modify external budget. Separate runtime/cost; fix exact compatible SDK and account rather than accepting wrong currency |
| Pipecat — runtime/media | Existing compatible isolated SDK, SARVAM_REALTIME_ENABLED, authorized Sarvam access, AARIV_RTC_WORKER_URL, AARIV_RTC_WORKER_TOKEN, AARIV_WORKER_URL on separate worker, reachable ICE/TURN as needed. [Pipecat docs](https://docs.pipecat.ai/) | `& .\.aariv-data\venvs\pipecat\Scripts\python.exe integrations/pipecat_webrtc.py --transport webrtc` for authorized local flow; hosted gateway per worker guide. Health/import not actual media. Explicit short approved session may consume credits, no full autonomous duplex or reconnect |
| LiveKit — prior 401 | [LiveKit Cloud](https://cloud.livekit.io/), matching exact authorized project's LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET. Keep LIVEKIT_ENABLED=false until credential check and owner approval. Worker/gateway values as documented | `node --env-file-if-exists=.env scripts/verify-livekit-activation.mjs --enable-on-pass` only owner authorization. Read-only credential probe/no room; pass then separately authorized short private media (potential charge). 401: recheck same project values privately, don't retry with unrelated keys |
| Browser-Use — isolated runtime | Existing Docker Desktop Linux engine, reviewed domain allowlist and isolated egress; no unrestricted host fallback | `.\scripts\Run-IsolatedBrowser.ps1 -Url https://example.com/` checks snapshot/egress without inference. Review snapshot; only deliberate later approved 105B extraction may cost credits. Stop if isolation not verifiable |
| FamilyBridge / Tutor Starter — upstream unknown | Supply exact authorized upstream URL, immutable commit and compatible license; organizer confirmation | Review source and compatibility before adaptation. Native local workflows are not upstream integration; no fake repo or access |

## P3 — Entitlement-dependent Sarvam products

- **Managed Voice Agents:** [Voice Agents dashboard/docs](https://docs.sarvam.ai/voice-agents/overview). Obtain authorized API/SDK access, exact committed tool-free sandbox deployment/application/version and separate billing approval. VOICE_AGENTS_ENABLED, VOICE_AGENTS_API_KEY, VOICE_AGENTS_ORG_ID, VOICE_AGENTS_WORKSPACE_ID, VOICE_AGENTS_DEPLOYMENT_ID, VOICE_AGENTS_APP_ID, VOICE_AGENTS_APP_VERSION, VOICE_AGENTS_SESSION_ENABLED, VOICE_AGENTS_SESSION_BALANCE_CONFIRMED. Only if approved runtime missing: `.\scripts\Install-OptionalIntegrations.ps1 -Component managed-voice`, then `.\scripts\Test-OptionalIntegrations.ps1 -Component managed-voice`. Inspect exact NO tools/hooks/telephony version. `npm run verify:managed-voice -- --file=ORIGINAL_WAV --confirm-paid --confirm-no-tools` with original 1–5s WAV. Expected private transcript artifact, reviewed import, no automated tasks/second inference. Separate potentially billable operation; stop on uncertain result.
- **Content Studio:** [dubbing documentation](https://docs.sarvam.ai/api-reference/creative-agents-dubbing/create-dub). Confirm entitlement, original single-speaker media rights, budget and SARVAM_DUBBING_ENABLED only after approval. On authorized protected preview configure local AARIV_VERIFY_URL, AARIV_VERIFY_EMAIL and AARIV_VERIFY_PASSWORD for dedicated entitled user (never reviewer). `npm run verify:cloud -- preflight` first, then deliberately `npm run verify:cloud -- dubbing --file=ORIGINAL_WAV --lang=te-IN --confirm-paid --confirm-rights`; known-job poll through UI or `dubbing-poll` with exact job ID (check script flags; no new job). Review export and voices; no cloning or automatic publication, charge possible. If access denied keep feature unavailable.
- **Cowork/private beta:** [Sarvam docs](https://docs.sarvam.ai/). Obtain exact account-authorized supported interface and terms; no invented connector or public action endpoint. Current manual reviewed export/handoff only; no billable CLI or invented activation procedure.

Actual runtime deployment, physical device and assistive technology, multilingual golden inputs, real hosted rollback/restore/retention and operational metrics need separate consented testing. All previous verification records are in [evidence](../evidence/manifest.md).
