# Aariv — Voice to Action

Turn an unstructured thought into a reviewed, feasible action plan. Aariv is an original implementation inspired by the owner’s capture, daily planning and reverse-planning projects; **no legacy source has been imported**.

## Run locally

Requires Node.js 24 and npm. No third-party dependencies. In PowerShell from this folder:

```powershell
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm start
```

Open `http://localhost:4173` in your own browser on the same computer. Server binds only to loopback; do not expose it publicly. If the runtime has isolated network namespaces, use a normal local terminal. In-app browser verification was blocked in the build environment.

### Live Sarvam configuration

`.env` has been created with blank key and disabled live settings. Edit it privately:

- `SARVAM_API_KEY`: your authorized Indus key (never paste in chat or commit it).
- `SARVAM_CREDIT_BALANCE_CONFIRMED=true`: only after privately confirming event balance and pricing.
- `SARVAM_LIVE_ENABLED=true`: only after the above and when you intentionally want paid requests.
- `SARVAM_DAILY_CALL_LIMIT` and `SARVAM_SESSION_CALL_LIMIT`: conservative request-count caps, **not credit amounts**. Defaults 6/day and 4/session. Reconcile in Indus.

Restart the server after editing. `npm run smoke:live` performs exactly one configured 105B extraction attempt; run it deliberately when authorized, not while another server process is making calls. It preserves a reserved request on uncertainty. No inference from tests, startup or health checks. `.env.example` is the committed template.

## Current implementation

- Manual capture, draft edit and review, deterministic dependency graph/scheduler, IST availability, locked slots, next action, focus and versioned replan; browser-local JSON export/import/reset and separate synthetic demo.
- Live-capable guarded adapters for Saaras v4, 105B, Bulbul v3, Mayura, Dictate, Prism and single-PNG Document AI. Bound inputs, consent, fixed endpoints, no automatic retries, server-only key, local request cap. **Synthetic contract tests only; zero live calls in development.**
- Local text sources and excerpt retrieval; reviewed action proposal; manual source-linked recall; family reminder/message draft; integer-paise expense ledger; local memory records; local .ics export.
- No automatic external communication, banking actions or connected sync. No invented vendor/live integrations. PDF, advanced integrations, cloud auth and public hosting remain pending.

Start with **Try synthetic demo** or **Capture thought**. Review task title, duration, date, priority and prerequisites, preview the plan, then confirm. Open Today or Focus, complete a ready task, and use Goals & plans to preview a changed timetable. No draft mutates accepted tasks.

## Evidence and limitations

See [docs/STATUS.md](docs/STATUS.md), [traceability](docs/TRACEABILITY.md), [architecture](docs/DEEP_TECHNICAL_ARCHITECTURE.md), and [implementation ledger](IMPLEMENTATION_VERIFICATION_LEDGER.md). Local automated checks cover contracts and domain behavior, not the full browser/provider acceptance suite. UI locale currently English; input/output language selections English, Hindi, Telugu are not human-verified. No public deployment, release, submission or organizer reuse approval is claimed. Do not deploy this loopback-only server as a public key-backed API.
