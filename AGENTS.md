# Aariv engineering rules

- Governing specification: `AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md`, Part I including Section 27 and Part II template. Preserve original unchanged.
- Owner authorizes selective reuse of Hazlo-OpenSource, Retraza-Kaaush, Reverse-Engg-VibeSprint and VaaniPlan after reported organizer discussion. Preserve exact attribution and applicable licenses. No edits to prior repositories or unapproved publication.
- Read `docs/STATUS.md`, `docs/TRACEABILITY.md`, `IMPLEMENTATION_VERIFICATION_LEDGER.md` before continuing. Record actual source/test/live/deploy evidence and blockers; never mark synthetic responses live.
- Node 24, npm, dependency-free ES modules and native HTTP chosen for the DNS-restricted environment. `npm ci --offline`, `npm run build`, `npm test`, `npm start`. No paid calls in CI, diagnostics, startup, or typing.
- Keys only in ignored `.env`; never print them. Live requires explicit enablement, verified account balance, per-session and daily limits; local-only 127.0.0.1 access. `npm run smoke:live` is one deliberate paid-candidate call; do not execute without account/budget consent.
- P0 capture → review → schedule → focus → completion → replan precedes expansion. Safety/approval/persistence and failure paths are release gates. No actual external sends, payments, publication or unreviewed tool execution.
- Keep all FR/NFR/SV/EXT/AT IDs; distinguish implemented, locally verified, live verified, blocked, deferred. Update docs and manifests with each change.
