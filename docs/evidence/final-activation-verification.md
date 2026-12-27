# Actual activation and release verification — 2026-12-27 IST

## Executed, not planned

| Gate | Result | Evidence |
|---|---|---|
| `npm run env:check` | PASS | Configured key groups present, issues empty; no credential values printed. Notion connected flag false; Calendar/RAGFlow/Actual disabled. |
| `Activate-Aariv.ps1` default nonbillable | PARTIAL | Exact combined private report `.aariv-data/verification/activation-summary-3d509e5f-8b8a-4422-a67a-3a497e7cd697.json`; no accounts created when schema unreachable, no paid dispatch. |
| Supabase service-role schema HEAD | BLOCKED | ENOTFOUND before authentication. Owner confirms migrations 001/003/004/006 SQL Editor succeeded; no repair or reapplication. |
| Notion authenticated data-source GET | BLOCKED | ENOTFOUND. No write; local enable flag unchanged. |
| LiveKit authenticated random unused-name ListRooms | BLOCKED | ENOTFOUND. No room or media created. |
| Sarvam public model catalog GET | BLOCKED | ENOTFOUND. No key sent; no inference/key verification. |
| JS regression | PASS | 163/163; includes real production-handler loopback against REST fixture lifecycle, no service claim. |
| Python regression | PASS with skip | 20 passed / 1 optional PDFium native-wheel skip (21 total); real Pillow TIFF test passed. |
| Local release HTTP | PASS | 22 static / 7 denial paths, 33.148 ms health, externalRequests=0. |
| Protected Vercel artifact | PASS | 85 module checks; build output, handler import, rewrites, private route exclusion, unconfigured fail-closed HTTP. Not deployed. |
| Git source preflight | PASS | 189 candidate paths, 188 scanned, one deleted template pending removal, no present private tracked files or configured credential matches; target remote matches. No staging/push. |
| Browser acceptance | BLOCKED | Chromium Crashpad named pipe error 0x6D before debug port; no real UI/mobile acceptance. |
| Browser-Use container | CONFIG PASS, runtime BLOCKED | `docker compose ... config --quiet` passed. Docker Linux engine pipe unavailable; no Chromium run or real network isolation claim. |
| Actual worker runtime endpoint/SDK | BLOCKED | Optional LiveKit/Pipecat/PDFium venvs unavailable; normal Windows `-InstallRuntimes` installs and tests without media. |

## Source evidence

- `scripts/verify-services.mjs` / `tests/activation.test.mjs`: actual narrow provider contract calls; Supabase schema/RPC checks; exact two-admin-user synthetic fixture lifecycle, authentication, direct table and foreign RPC denial, stale CAS/CSRF, tenant persistence, family revocation, concurrent request admission and unpaid quota denial, job persistence, unpaid worker gates, logout and exact cascading cleanup. Positive cap saturation and actual live service verification still separate. Unknown admin create outcome retains private exact marker journal; no broad deletion.
- `scripts/Activate-Aariv.ps1`, `scripts/activate-private-env.mjs`, `scripts/provision-owner.mjs`: single command, preserving existing private credentials; no automatic owner creation; explicit optional paid prompt. `integrations/verify_worker_runtime.py` real worker entrypoint health and unsigned denial when SDK installed.
- `public/conversation.mjs`, `public/app.mjs`: reviewed input edits survive polling, stale turns rejected, central capture transfers full reviewed transcript without paid call. Not autonomous duplex LLM/TTS.
- `public/document-preview.mjs`, `tests/document-mutations.test.mjs`: PNG full chunk CRC and JPEG full marker chain; malformed ZIP symlink/disk and trailing bytes denied before image decoder. Existing invalid PNG fixture checksum corrected; native PDFium and provider accuracy pending.
- `integrations/browser_review.py`, `integrations/browser_proxy.py`, `services/browser.Dockerfile`, `services/browser.compose.yml`, `scripts/Run-IsolatedBrowser.ps1`: isolated read-only browser boundary and public pinned proxy; actual runtime pending. TLS tunnel cannot inspect same-origin encrypted HTTP methods; no intentional submission or agent action.
- `scripts/release-source-check.mjs`: read-only working tree/source scanner; review staged diff and history prior to actual publication.

Final documentation-inclusive source scan: 190 candidate paths / 189 scanned, one pending template deletion, zero credential matches. Final documentation-inclusive source scan: 190 candidate paths / 189 scanned, one pending template deletion, zero credential matches. No successful Sarvam service response, real external action, genuine remote DB verification, new deployment URL or hackathon submission claimed. Calendar, RAGFlow and Actual connected integrations deferred by owner. FamilyBridge and Tutor Starter exact upstream identity, private Cowork entitlement, media host, runtime and device gates remain.
