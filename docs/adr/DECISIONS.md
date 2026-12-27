# Architecture decision register (2026-12-26)

Owner: Yellanki Kaushik; engineering implementation. Revisit after network, entitlement and organizer clearance. These decisions describe current local code; not infrastructure approvals.

| ADR | Decision, alternatives and consequence |
|---|---|
| ADR-001 | Fresh independently authored code versus importing four repositories; organizer reuse unresolved, owner confirmed fresh. No imported assets/dependencies, partial read-only audit. |
| ADR-002 | Node 24 native HTTP + browser ES modules with runtime validation vs proposed React/Vite/TS or FastAPI. Git/npm network DNS restricted and React/Vite/TS cache empty; dependency-free install verified. Consequence: less framework tooling/static type check; revisit React/TS when network enables and no destabilization. One package lock. |
| ADR-003 | Browser-local data, isolated demo key versus Supabase/cloud; no account or cloud persistence, local scope only, export/import. Public access requires new auth/tenant/qouta design. |
| ADR-004 | Direct documented Sarvam REST, fixed model IDs, disk call-count caps, no default live. Account billing/credit units unverified, one explicit paid probe after owner setup. |
| ADR-005 | Deterministic DAG/availability scheduler with version receipts vs LLM schedule mutation. Completed/locked invariants, unscheduled reasons; human confirms, no optimizer claim. |
| ADR-006 | Push-to-talk short WAV vs Pipecat/LiveKit/managed agent. Simple bounded REST avoids concurrent transport/extra calls. Both realtime frameworks deferred. |
| ADR-007 | Local text + single PNG parse and source literal search vs external RAGFlow deployment. No embeddings/semantic retrieval claim; PDF deferred until robust validation. |
| ADR-008 | No browser automation connector until safe constrained network sandbox, entitlement and negative tests. User-provided source workflow only. |
| ADR-009 | Learning, family and budget local context/action extensions; no bank/contacts access, no auto send, exact integers. External connectors deferred. |
| ADR-010 | Run loopback only; no Vercel/GitHub push or public route without owner authorization/security; rollback by known source version and JSON export. |
| ADR-011 | English UI, EN/HI/TE speech/input choices, keyboard/native controls, responsive CSS. Human language/browser test not yet done; no unsupported scoring claim. |
| ADR-012 | Original quote/evidence plus reviewed source; no shared provider cache or private raw logs. Redacted process traces and local request count; no unsupported retention claim. |
| ADR-013 | Vercel chosen by owner; preserve existing browser/native Node implementation. Build Output API v3 allowlisted static output and one Node 24 functions entry, no legacy API autoload. Actual deployment pending account/network. |
| ADR-014 | Durable identity/storage contract separate from loopback. Prepared Supabase Auth + Postgres with private service-role RPCs; owner deferred provider choice and may choose another. No paid provisioning or provider lock-in decision; cloud fail closed without a real compatible implementation. CAS snapshots, atomic global/user daily limits, durable receipt/lease and revocable scopes. Fixtures only; actual SQL gates not executed. |
| ADR-015 | Separate compatible worker runtime for Pipecat/LiveKit/Browser Use and Actual instead of trying to run RTC/CDP/SDK cache in serverless. Short-lived scoped worker bearer or signed read-only HTTPS worker; no ordinary account or external action authority. Actual worker hosting/SDK/network missing. |
| ADR-016 | Scoped manual Notion/Calendar reads and reviewed create instead of unreviewed continuous sync; exact durable external action digest prevents lost-receipt retry. No remote update/delete. Restricted static 1–5-page PDF admitted conservatively; complex PDF unsupported. Explicit grounded semantic assessment with local keyword fallback. |
| ADR-017 | Consolidated one private .env and one .env.example, appended only missing defaults. No full env into Actual worker or Vercel; explicit names only. Redacted configuration check. |
| ADR-018 | Phone-first five-tab UI, no framework rewrite; maintain reviewed domain APIs. Static-only service worker avoids cached private pages/api; local browser acceptance not yet available. |
| ADR-019 | Compare deadline, priority and quick-win deterministic schedules; retain default deadline policy, hard constraints and exact selected schedule recomputation on approval. No upstream competition code imported pending event clearance. |
