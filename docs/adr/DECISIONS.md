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
