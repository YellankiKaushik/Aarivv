# Aariv environment activation — owner checklist (2026-12-27 IST)

> Historical snapshot from the previously published baseline. The [current documentation index](../README.md), [release status](../release/STATUS.md) and [owner activation](../release/OWNER_ACTIVATION.md) supersede old instructions. Do not execute historical paid commands.

One action checklist; [credential matrix](../guides/CREDENTIALS.md) is the authoritative register and [environment audit](ENVIRONMENT_AUDIT.md) documents evidence. No new credentials needed for core local manual workflow. Do not re-enter existing keys, install runtimes, reapply migrations or enable more paid calls during this audit.

## P0 — essential before comprehensive testing

1. **Inspect both Vercel scopes privately.** [Vercel dashboard](https://vercel.com/dashboard) → Aarivv → Settings → Environment Variables. Review names and environment assignments without exposing values. Preview and Production separately. Dashboard required login during audit; zero individual assignments verified. See [environment scopes](https://vercel.com/docs/deployments/environments) and [system variables](https://vercel.com/docs/environment-variables/system-environment-variables).
   - SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY: all present locally. Match exact project in approved scopes. [Supabase project dashboard](https://supabase.com/dashboard/projects) → Project Settings → API Keys; [modern key documentation](https://supabase.com/docs/guides/getting-started/api-keys). No legacy aliases needed; never expose privileged secret.
   - AARIV_SESSION_HMAC: existing independent generated secret; retain exact authorized assignment, do not regenerate.
   - AARIV_ORIGINS: exact approved HTTPS origins, comma-separated, no trailing slash/path. Production https://aarivv.vercel.app; Preview actual protected Preview origin (not guessed). Source accepts platform-injected VERCEL_URL / VERCEL_PROJECT_PRODUCTION_URL valid .vercel.app hosts as fallback. Check system variable access. Not needed for local loopback.
   - SARVAM_LIVE_ENABLED=false, SARVAM_CREDIT_BALANCE_CONFIRMED=false, SARVAM_REALTIME_ENABLED=false, SARVAM_DUBBING_ENABLED=false during hosted auth/security acceptance. Keep SARVAM_DAILY_CALL_LIMIT=6, SARVAM_SESSION_CALL_LIMIT=4, no reset or increase. SARVAM_API_KEY present locally, only server-side if later activated. [Sarvam dashboard](https://dashboard.sarvam.ai/) to inspect actual grant. Local ledger 6/6, original session 4/4; no further paid calls now.
   - Hosted Notion only after owner authorization: AARIV_EXTERNAL_OWNER_ID, NOTION_ENABLED, NOTION_API_KEY, NOTION_DATA_SOURCE_ID, NOTION_TITLE_PROPERTY. Existing locally configured Notion trio and mapping passed prior sync; no re-entry or replacement needed unless actual access fails. Owner UUID blank locally; identify exact account privately below. [Notion integrations](https://www.notion.so/my-integrations) and selected data source share. Until owner permission proof keep hosted connector disabled.
   - Keep LIVEKIT_ENABLED, CALENDAR_ENABLED, RAGFLOW_ENABLED, RAGFLOW_MUTATIONS_ENABLED, ACTUAL_SERVICE_ENABLED, VOICE_AGENTS_ENABLED false/unconfigured. Do not place operator passwords, grants, bypass or Actual server secret in Vercel. All provider secrets server-side only.

2. **Privately diagnose exact owned account and membership, no inference.** From normal Windows PowerShell in project root:

       powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Repair-AarivHosting.ps1

   Enter owned email/password privately. Script checks Auth/membership, distinguishes missing vs existing rejected account, verifies hosted session and may offer exact membership repair/creation, external approval and local UUID persistence. **During the audit, decline all mutation prompts; do not type YES unless you personally explicitly authorize the specific action.** No automatic password reset, public registration, or paid-enable. If account exists but rejects credentials, inspect email confirmation and auth restrictions in [Supabase dashboard](https://supabase.com/dashboard/projects) → Authentication → Users. Initial enabled membership with paid disabled; external UUID only for approved connector. Do not reapply verified SQL migrations.

3. **Redacted local checks (no network):**

       npm run env:check
       npm run env:activation
       node --test tests/env.test.mjs

   Expect 92 rows, 61 template, 30 populated, calendar.configured=false, cloud.configured=true but cloud.hostedConfigReady=false for raw local config, zero reported enabled-group format issues. Offline testing possible now. After manually correcting actual Vercel assignments and explicitly authorizing later redeploy, privately verify hosted authentication; do not infer from public health. For hosted two-user isolation use temporary AARIV_VERIFY_URL and authorized AARIV_VERCEL_BYPASS only if needed; see [Vercel deployment guide](../deployment/VERCEL_DEPLOYMENT.md) and scripts/Verify-CloudIsolation.ps1. No paid smoke during audit.

## P1 — only when release owner authorizes live testing

- Confirm actual Sarvam balance and durable hosted quota. Keep 6/4 caps. Previously verified 105B, Saaras, Bulbul and English flagship should not be repeated without reason. For remaining shared-key capability routes (Translate/Mayura, Document AI, Token Factory, Prism, Dictate) verify supported product/account access in [Sarvam documentation](https://docs.sarvam.ai/); no invented keys. Content Studio separate entitlement/rights/cost approval; Cowork/private beta no supported entitled API established.
- LiveKit matching trio: [LiveKit Cloud](https://cloud.livekit.io/) → matching project settings/API keys. Existing trio passes format but prior actual 401, keep LIVEKIT_ENABLED=false. After correction run credential-only verifier without enable flag:

       node --env-file-if-exists=.env scripts/verify-livekit-activation.mjs

  Embedded Pipecat/LiveKit require approved separate HTTPS RTC gateway plus AARIV_RTC_WORKER_URL/TOKEN (independent signing secret shared only server/gateway). Local one-turn AARIV_WORKER_URL/TOKEN are generated by wrappers; not separate Pipecat provider credential. Existing SDK/health tests passed; no reinstall.

## P2 — optional, defer for core

| Service | Configure only if chosen | Official acquisition / runtime |
|---|---|---|
| Google Calendar | CALENDAR_ENABLED, GOOGLE_CALENDAR_ID, either GOOGLE_CALENDAR_ACCESS_TOKEN or complete GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET / GOOGLE_OAUTH_REFRESH_TOKEN | [OAuth credentials](https://console.cloud.google.com/apis/credentials), explicit scoped Calendar consent and offline grant. |
| RAGFlow | RAGFLOW_URL/API_KEY/DATASET_ID, retrieval gate, separate mutations approval | [RAGFlow docs](https://ragflow.io/docs/), authorized instance and dataset key. |
| Actual Budget | ACTUAL_SERVER_URL/PASSWORD/SYNC_ID/ACCOUNT_ID, ACTUAL_CURRENCY=INR, optional ACTUAL_ENCRYPTION_PASSWORD; hosted ACTUAL_SERVICE_URL/TOKEN and gates | [Actual docs](https://actualbudget.org/docs/), own server/budget/account; exact compatible SDK build arg and separate HTTPS worker. Raw Actual credentials not on Vercel. |
| Sarvam Voice Agents | VOICE_AGENTS_API_KEY/ORG_ID/WORKSPACE_ID/DEPLOYMENT_ID; optional reviewed app/version and separate session/balance flags | [Voice Agents](https://apps.sarvam.ai/) and [SDK documentation](https://docs.sarvam.ai/voice-agents/deploy/sdks/python). Separate workspace entitlement and session cost. |
| Browser-Use | No credential; reviewed AARIV_BROWSER_URL wrapper, isolated runtime | [Browser-Use upstream](https://github.com/browser-use/browser-use); actual network isolation verification still needed. |
| FamilyBridge/Tutor Starter, podcast, family, learning | No additional env secret for native workflows; Supabase and explicitly authorized Sarvam model access | Exact upstream sources unresolved; cookbook audio assembly not proof of actual live podcast generation. |

No need to create every optional account. Preserve the single private .env, single sanitized .env.example and existing .gitignore. All further actions scoped and explicitly authorized.
