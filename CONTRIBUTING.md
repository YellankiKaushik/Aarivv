# Contributing to Aariv

Aariv uses Node 24, native ES modules and a dependency-free core. Read [AGENTS.md](AGENTS.md), [architecture](docs/architecture/DEEP_TECHNICAL_ARCHITECTURE.md), [traceability](docs/development/TRACEABILITY.md) and [security](SECURITY.md) before editing.

## Development

1. Create a focused branch from the latest reviewed main; preserve dirty work and never force-push.
2. Run `npm ci --offline`, then `npm run start:review`. Do not require keys for local functional checks.
3. Keep pure scheduling/domain logic in `src/`, UI in `public/`, guarded provider contracts in `api/`, and hosted concerns in `cloud/`. Do not introduce a framework or dependency unless justified.
4. Use explicit validation, safe typed errors, exact source provenance, revision-bound approval and deterministic tests. No hidden external writes, spending, telemetry or background paid retries.
5. Add targeted tests for success, refusal and recovery, update the single [closure register](docs/release/DEVELOPMENT_CLOSURE_REGISTER.md) and machine traceability together, and distinguish fixtures from live evidence.
6. Before review, run `npm test`, `npm run build`, `npm run docs`, `npm run release:check`, `npm run release:vercel`, `node scripts/release-source-check.mjs` and `git diff --check`. Rerun `npm run test:ui-browser` in normal Windows if covered browser source changes.

## Review and issue reports

Use GitHub issues for non-sensitive bugs: include reproduction, expected and observed behavior, version, platform, scope and redacted logs. Never attach private workspace dumps, keys or actual provider receipts. Security disclosures follow [SECURITY.md](SECURITY.md).

Pull requests should identify requirement IDs, files changed, exactly executed tests, unverified behavior, security/consent impact, and migration or rollback implications. Request owner approval before adding dependencies, enabling services, dispatching external requests, publishing or deploying. Public access is not an implied redistribution license; confirm owner licensing terms before contributing or redistributing third-party material.
