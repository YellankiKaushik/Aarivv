# Integration register

No genuine vendor calls have occurred. Repository audit is in `REPOSITORY_AUDIT.md`. All code is fresh. Alternative independent implementation does not close a requested connector.

| ID | Integration | Current status / next gate |
|---|---|---|
| EXT-01 | Four owner repositories | Inspected pinned excerpts; independently implemented unified core; prior code reuse not permitted until organizer confirms; full workflow not live-verified |
| EXT-02 | Pipecat + FamilyBridge | Local reminder & translated draft path implemented; Pipecat transport deferred (network/dependency/entitlement); AT-26/27/33/34 pending |
| EXT-03 | Tutor starter + memory/assessment | Independently implemented quoted practice, keyword assessment/adaptive due, duration memory and deletion; local tests; actual external starter not adopted; AT-23/24 partial |
| EXT-04 | Podcast generator | Independently implemented quoted source script, recall and optional Bulbul narration; no external generator integration or live playback; AT-25 partial |
| EXT-05 | Browser-Use + 105B | Deferred: no arbitrary URL/browser access; user supplied text retrieval only; actual sandbox needed AT-35 |
| EXT-06 | Actual Budget | Optional official SDK read adapter and CSV export implemented, fixture tested; SDK not installed, account not configured, no actual service run; AT-30 partial |
| EXT-07 | RAGFlow | Scoped documented REST retrieval adapter implemented, fixture tested; no account/dataset/configuration or live service; AT-36 partial |
| EXT-08 | LiveKit | Deferred: no real-time voice room/transport; bounded REST chosen, no double calls; AT-33/34 pending |
| EXT-09 | Notion/calendar | Reviewed create-only REST connectors with persisted duplicate guard and local .ics; fixtures pass; no account configuration/authorized external write, no bidirectional sync; AT-31/32 partial |

External tooling disposition: Sarvam cookbook/SDK/MCP reference-only, direct REST chosen; Super Productivity, VocaTask, Chrono reference-only; no libraries installed or copied. Actual SDK, RAGFlow, Notion and Calendar adapter implementations are not verified service integrations. Pipecat, Browser-Use, LiveKit and managed Sarvam platforms remain unimplemented/blocked. License evidence/commit hashes in repository audit; Actual upstream MIT license at LICENSE.txt inspected separately. No tool side effect before exact confirmation; browser and managed connectors off. Detailed current contracts and exact blockers in [milestone 2](SECOND_MILESTONE_AS_BUILT.md).
