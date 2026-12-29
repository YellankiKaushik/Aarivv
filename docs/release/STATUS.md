# Current release status

**Candidate:** 0.1.0 repository closure. Local main and remote GitHub main were independently read-only matched at c91cd2933f62cce0fd153917f2299f2b70d29521 before edits. The public Vercel landing page was retrieved during closure; actual protected hosted Auth and the deployed commit were not verified (local direct HTTPS DNS blocked). No push or deployment in this task.

## Current scope

- Core bounded manual workflow, reviewed task/availability/dependency/focus/replanning, intelligence workspaces, public demo and multilingual UI: verified locally.
- Actual prior English Saaras–105B–Bulbul flagship, Notion reviewed roundtrip and existing Supabase database/Auth/two-user evidence retained.
- Current 53-file browser source fingerprint matches the successful Windows receipt; no relevant runtime source changes.
- Fresh-clone tests/verification no longer require ignored original specifications. Public metadata pins original hashes and exact requirements; local originals verified when available.
- Documentation consolidation and source/Docker private-spec exclusion; no paid requests or runtime redesign.

## Verified baseline

2026-12-29: 257/257 tests, 116 modules, actual browser all three stages, 68-file artifact, 237 source candidates and 27 static/7 denied paths. These are historical baseline results, not newly executed results.

## Final repository regression (2026-12-29)

| Check | Observed result |
|---|---|
| Working tree `npm test` | PASS: 259/259, 0 skipped, 0 failed |
| Clean publication-only copy (260 files, no `.env`, private specifications or Git data) | PASS: `npm ci --offline`, 259/259 tests, docs, release loopback, protected Vercel artifact |
| `npm run build` | PASS: 117 JavaScript modules, browser credential-pattern check |
| `npm run docs` | PASS: 69 Markdown documents, 962 checked local file/anchor references, no missing/case mismatches; all 56 acceptance IDs and original architecture mapping preserved |
| `npm run release:check` | PASS: 27 static paths, 8 private/source paths denied, session/CSRF/consent safeguards; 16.798 ms actual loopback health, 0 external requests |
| `npm run release:vercel` | PASS: 68 artifact files, protected Node 24 function, fail-closed unconfigured HTTP, no remote calls or secret bytes |
| `git diff --check` | PASS after removal of trailing blank lines; staged changes still need owner preflight |
| Source audit | PASS: 260 existing candidate files scanned, 29 pending old path removals, 0 private tracked paths, 0 violations; no staged files |
| Real Chromium acceptance | Retained 2026-12-29 owner receipt, 3/3 stages, 0 paid calls; independently recomputed identical 53-file fingerprint (`8916860c357787ad9bad9c6d6ba5ee3d73e5c10c4c247e81b691591cca8abc44`). No unnecessary rerun |
| Python integration tests | New reruns BLOCKED before test execution: all three existing virtual environments failed Windows process creation (exit 101); system `py -0p` reports no installed Python visible to this environment. Prior real SDK/PDFium and fixture evidence preserved. No reinstall |
| Mermaid rendering | Source diagrams retained/updated; dedicated renderer unavailable locally, visual rendering not independently reverified |

No new paid operations. Use the owner-side [test instructions](../testing/TESTING_AND_EVALUATION.md) for optional Python reruns and the hosted acceptance procedure; not a claim of hosted acceptance.

## Separate remaining gates

The [single master register](DEVELOPMENT_CLOSURE_REGISTER.md) scopes the 56 acceptance requirements. Ordinary documented model APIs still need approved novel verification; physical device/language quality, hosted authentication, production backup/restore, metrics and reviewer activation remain distinct. Runtime/account gates for Calendar/RAGFlow/Actual/RTC/Browser-Use, entitlement and unknown upstream identity are listed in [owner activation](OWNER_ACTIVATION.md). Broader unsupported formats, background sync, autonomous agents and community networks are not represented as complete.

**Publication:** candidate prepared for owner review; no staging, commit, push, deployment, account mutation, credential or limit change performed. Actual licensing and organizer clearance remain owner decisions. [Historical status](../archive/STATUS_HISTORY.md); [evidence index](../evidence/manifest.md).
