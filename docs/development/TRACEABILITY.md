# Requirements traceability

Generated crosswalk from [traceability.json](traceability.json). The immutable requirement IDs and normative hashes are pinned in [spec-contract.json](../product/spec-contract.json). The owner originals are intentionally excluded from public clones. The **single current acceptance register** is [DEVELOPMENT_CLOSURE_REGISTER.md](../release/DEVELOPMENT_CLOSURE_REGISTER.md); historical statuses in JSON do not supersede its Phase 5 overlay.

## Functional crosswalk (30)

| FR | Priority | Packages | Acceptance IDs |
|---|---|---|---|
| FR-001 | P0 | IMP-04, IMP-11 | AT-01, AT-16 |
| FR-002 | P0 | IMP-06, IMP-07, IMP-11 | AT-02, AT-03, AT-04, AT-15 |
| FR-003 | P0 | IMP-07, IMP-08 | AT-05, AT-06, AT-15 |
| FR-004 | P0 | IMP-08, IMP-09 | AT-06, AT-08, AT-12 |
| FR-005 | P0 | IMP-08 | AT-07, AT-08 |
| FR-006 | P0 | IMP-05, IMP-08, IMP-09 | AT-09, AT-10, AT-12 |
| FR-007 | P0 | IMP-09 | AT-11, AT-12 |
| FR-008 | P0 | IMP-09 | AT-12, AT-10 |
| FR-009 | P0 | IMP-10 | AT-14, AT-15, AT-04 |
| FR-010 | P0 | IMP-05, IMP-07, IMP-08, IMP-11 | AT-05, AT-09, AT-12, AT-44 |
| FR-011 | P0 | IMP-05, IMP-11 | AT-10, AT-13, AT-46, AT-47 |
| FR-012 | P0 | IMP-04, IMP-11, IMP-21, IMP-22 | AT-01, AT-16, AT-43, AT-45 |
| FR-013 | P1 | IMP-12 | AT-17, AT-15 |
| FR-014 | P1 | IMP-13 | AT-20, AT-21 |
| FR-015 | P1 | IMP-13, IMP-19 | AT-22, AT-21; AT-36 if RAGFlow integrated |
| FR-016 | P1 | IMP-14 | AT-23, AT-25 |
| FR-017 | P1 | IMP-15 | AT-26, AT-27 |
| FR-018 | P1 | IMP-16 | AT-28, AT-29; AT-30 if Actual Budget integrated |
| FR-019 | P1 | IMP-05, IMP-14, IMP-15 | AT-24, AT-27, AT-47 |
| FR-020 | P1 | IMP-17 | AT-31, AT-32 |
| FR-021 | P1 | IMP-12 | AT-19, AT-42 |
| FR-022 | P1 | IMP-12, IMP-15 | AT-18, AT-26 |
| FR-023 | P1 | IMP-14 | AT-25, AT-14 |
| FR-024 | P1 | IMP-11, IMP-21 | AT-44, AT-41, AT-53 |
| FR-025 | P2 | IMP-18 | AT-33, AT-34 |
| FR-026 | P2 | IMP-19 | AT-35, AT-42 |
| FR-027 | P2 | IMP-20 | AT-38 (Voice Agents), AT-39 (Content Studio), AT-52 (Cowork) |
| FR-028 | P2 | IMP-17, IMP-23 | AT-32, AT-56 |
| FR-029 | P2 | IMP-23, IMP-20 | AT-48 (batch speech), AT-49 (document translation), AT-50 (audio variants), AT-51 (model role/routing) |
| FR-030 | P2 | IMP-20 | AT-40 |

## Non-functional requirements

| ID | Requirement / acceptance mapping |
|---|---|
| NFR-01 | AT-01–16, AT-41–43, AT-45; actual P0 gate |
| NFR-02 | AT-07, AT-08, AT-12 |
| NFR-03 | AT-09, AT-10, AT-12, AT-27, AT-31, AT-35, AT-42 |
| NFR-04 | AT-41, AT-42, AT-43, AT-44 |
| NFR-05 | AT-15, AT-17, AT-14; AT-48/49/50 for advertised advanced language paths |
| NFR-06 | AT-03, AT-04, AT-13, AT-34, AT-46 |
| NFR-07 | AT-07, AT-08, AT-09, AT-10, AT-12 |
| NFR-08 | AT-53 scheduler measurement |
| NFR-09 | AT-53 live workflow timing, AT-04 |
| NFR-10 | AT-02, AT-04, AT-21, AT-34, AT-41, AT-48, AT-49, AT-51 |
| NFR-11 | AT-01, AT-15, AT-16, AT-50 for enabled variants |
| NFR-12 | AT-13, AT-22, AT-46, AT-47 |
| NFR-13 | AT-10, AT-22, AT-29, AT-36 if enabled, AT-42, AT-47 |
| NFR-14 | AT-05, AT-20, AT-22, AT-23, AT-25, AT-35 if enabled |
| NFR-15 | AT-28, AT-29, AT-30 if enabled |
| NFR-16 | AT-41, AT-44, AT-48–52 if enabled |
| NFR-17 | AT-43, AT-45 |
| NFR-18 | AT-04, AT-13, AT-43, AT-46 |
| NFR-19 | AT-09, AT-27, AT-31, AT-35, AT-38 if enabled, AT-42, AT-52 if enabled, AT-56 if enabled |
| NFR-20 | AT-45, AT-55 |
| NFR-21 | AT-45, AT-54 |
| NFR-22 | AT-44, AT-53 |

## Sarvam capabilities

| ID | Requirement / acceptance mapping |
|---|---|
| SV-01 | SV-01 Saaras; FR-002/029; AT-02/15; AT-48 if batch claimed |
| SV-02 | SV-02 Sarvam 105B; FR-003/005/008; AT-05/07/12 with real model metadata and deterministic validation |
| SV-03 | SV-03 Bulbul; FR-009/023/029; AT-14/25; AT-50 if advanced variants claimed |
| SV-04 | SV-04 Translate/Mayura; FR-013; AT-17; evidence for each distinct advertised mode |
| SV-05 | SV-05 Document AI; FR-014/015/029; AT-20–22; AT-49 if document translation claimed |
| SV-06 | SV-06 Prism; FR-021; AT-19 with actual typed decision |
| SV-07 | SV-07 Token Factory; FR-024/029; AT-37, AT-51 for model-role routing, actual selected secondary role |
| SV-08 | SV-08 Dictate; FR-022; AT-18 with actual Dictate output |
| SV-09 | SV-09 Voice Agents; FR-027; AT-38 separate from direct speech APIs |
| SV-10 | SV-10 Content Studio; FR-027; AT-39 independent entitled product/creative API result |
| SV-11 | SV-11 Cowork; FR-027; AT-52 independent entitled documented workflow/handoff |
| SV-12 | SV-12 Beta; FR-030; AT-40 only if entitled and reporting permitted |

## External groups

| ID | Requirement / acceptance mapping |
|---|---|
| EXT-01 | EXT-01 owner foundation; AT-55 pinned source/eligibility + AT-01–16 and source/actual new code |
| EXT-02 | EXT-02 Pipecat + FamilyBridge; AT-26/27 plus AT-33/34 executed specifically with Pipecat, not other transport |
| EXT-03 | EXT-03 Tutor/assessment; AT-23/24 with provenance and actual provider usage |
| EXT-04 | EXT-04 Podcast/recall; AT-25 with source-linked original audio and recall workflow |
| EXT-05 | EXT-05 Browser-Use + 105B; AT-35 with actual Browser-Use adapter/model interface; source-only fallback not completion |
| EXT-06 | EXT-06 Actual Budget; AT-28/29 plus AT-30 actual interoperable reviewed connection/import/export |
| EXT-07 | EXT-07 RAGFlow; AT-20–22 plus AT-36 actual RAGFlow connection; lightweight alternative labeled distinct |
| EXT-08 | EXT-08 LiveKit; AT-33/34 executed specifically with LiveKit, independently of Pipecat |
| EXT-09 | EXT-09 Notion/calendar; AT-31/32; prove only actually connected paths, local export distinct |

## Workflows

| ID | Requirement / acceptance mapping |
|---|---|
| WF-01 | WF-01 capture to action; AT-02–06, AT-08, AT-09 |
| WF-02 | WF-02 goal to plan; AT-07–09, AT-11 |
| WF-03 | WF-03 delay/replan; AT-11/12, AT-10 |
| WF-04 | WF-04 document to action; AT-20/21/22/49 |
| WF-05 | WF-05 adaptive study; AT-23/24/25 |
| WF-06 | WF-06 family reminder; AT-18/26/27 |
| WF-07 | WF-07 finance review; AT-28/29/30 |
| WF-08 | WF-08 web-to-action; AT-35/42 |
| WF-09 | WF-09 audio brief and recall; AT-25/50 |
| WF-10 | WF-10 reviewed export/share; AT-31/32/56 |
| WF-11 | WF-11 provider interruption; AT-03/04/41/46 |
| WF-12 | WF-12 memory/document revocation; AT-22/24/47/56 |
| WF-13 | WF-13 real-time voice; AT-33/34 |

## Leverage

| ID | Requirement / acceptance mapping |
|---|---|
| LEV-01 | LEV-01 orchestration; AT-02, AT-05, AT-14, AT-20, AT-44, AT-51; real typed roles and provider stages, safe workflow |
| LEV-02 | LEV-02 workflow design; AT-05, AT-08, AT-11, AT-12, AT-53; effort reduction and complete execution flow |
| LEV-03 | LEV-03 multilingual UX; AT-15, AT-17, AT-50; verified locale/mode/voice and accessible text alternatives |
| LEV-04 | LEV-04 trust; AT-07, AT-09, AT-10, AT-22, AT-42; validation, provenance, permissions and exact approval |
| LEV-05 | LEV-05 personalization; AT-23, AT-24, AT-47; user-reviewed consented context changes output, deletion works |
| LEV-06 | LEV-06 data intelligence; AT-05, AT-20, AT-22, AT-29; extracted data and source-specific action |
| LEV-07 | LEV-07 efficiency; AT-53; measured like-for-like timing and interaction count, no fabricated time savings |
| LEV-08 | LEV-08 cost reduction; AT-41, AT-44, AT-51, AT-53; measured usage and stated pricing assumptions, deterministic work vs actual paid calls |
| LEV-09 | LEV-09 distribution; AT-01, AT-16, AT-43, AT-45; usable verified deployment and accurate setup |
| LEV-10 | LEV-10 community/network potential; AT-32, AT-56; optional reviewed cross-language knowledge sharing, privacy and attribution; actual usage not asserted without evidence |

## Security controls

| ID | Requirement / acceptance mapping |
|---|---|
| SEC-01 | See canonical JSON and master closure register |
| SEC-02 | See canonical JSON and master closure register |
| SEC-03 | See canonical JSON and master closure register |
| SEC-04 | See canonical JSON and master closure register |
| SEC-05 | See canonical JSON and master closure register |
| SEC-06 | See canonical JSON and master closure register |
| SEC-07 | See canonical JSON and master closure register |
| SEC-08 | See canonical JSON and master closure register |
| SEC-09 | See canonical JSON and master closure register |
| SEC-10 | See canonical JSON and master closure register |

## Implementation packages

| ID | Requirement / acceptance mapping |
|---|---|
| IMP-00 | None; Workspace preflight, owner Git status/AGENTS instructions, safe read-only source snapshots, event/reuse rule question and time budget; Source and git evidence, no modifications to prior repos |
| IMP-01 | 00; Four source audits, compare ReversePath variants, external licenses/provenance and dependency architecture; choose base; ADR + reuse ledger; no duplicated framework |
| IMP-02 | 00; Official product/SDK/current catalog, account access and credit plan, model roles, runtime constraints and safe env; capability matrix; no unverified API calls |
| IMP-03 | 01,02; Initial PRD and architecture index with all template sections, actual source tree, threat model, golden cases, FR/NFR traceability; documents reflect current vs target; missing explicit |
| IMP-04 | 01,03; New Aariv scaffold/branch, original app shell, protected server boundary, fixtures and tests, pinned dependency/lockfile, safe configuration; install/typecheck/build/unit passes; no credentials exposed |
| IMP-05 | 04; Domain schemas, evidence references, session/review/store versioning, storage migration/export; typed contracts and storage/reload tests |
| IMP-06 | 02,04,05; Capture UI and server audio adapter with typed manual mode and STT live probe if entitled; AT-01/02/03/04, no provider charge without quota |
| IMP-07 | 02,05,06; Sarvam structured extraction, clarification UI, validation and deterministic rules; AT-05/06, actual task proposal from real STT/text where allowed |
| IMP-08 | 05,07; Reverse goal graph, deterministic scheduler, plan review/acceptance, next action; AT-07/08/09/10 |
| IMP-09 | 05,08; Focus timer/completion, check-in and candidate revision diff, stale rejection and reload; AT-11/12/13 |
| IMP-10 | 02,06,09; Bulbul readback, language selector and player; core end-to-end and error mode; AT-14/15/16 |
| IMP-11 | 04–10; Core P0 security, budget admission control and deployment acceptance with first actual core demo; P0 core gates all pass or explicitly blocked |
| IMP-12 | 11; Translation + Dictate + Prism: user-visible useful flows/actual probes, preservation checks; AT-17/18/19; SV integration evidence |
| IMP-13 | 11,12; Document AI extraction, job handling, source evidence, retrieval and document-to-action; AT-20/21/22 |
| IMP-14 | 12,13; Learner/tutor + memory/assessment and podcast/recall with actions; AT-23/24/25 |
| IMP-15 | 12,05; FamilyBridge reminder/translated reviewed draft; scope and privacy; AT-26/27 |
| IMP-16 | 05,13; Local reviewed budget/receipt/expense workflow and Actual Budget feasibility/interoperability; AT-28/29/30 |
| IMP-17 | 05,11; Local .ics/data export, optional authorized Notion/calendar sync, review/sharing; AT-31/32 |
| IMP-18 | 11–16; Selected real-time voice adapter; alternate transport only on actual need and verified capacity; family integration; AT-33/34 |
| IMP-19 | 11,13; Browser-Use/Sarvam controlled retrieval and RAGFlow interoperability after safety and entitlement review; AT-35/36 |
| IMP-20 | 02,11; Token Factory secondary/embedding role; optional verified Voice Agents/Content Studio/Cowork/Beta, authorized tests and separate product evidence; AT-37/38/39/40/51/52 |
| IMP-23 | 12,13,17,20 as applicable; Supplemental P2: batch STT, document translation, accessible audio variants, model-role comparison, consented cross-language/community sharing; implement in independent slices only if entitled; AT-48/49/50/51/56 |
| IMP-21 | 11 plus enabled expansion packages (12–20,23); not blocked by intentionally disabled optional work; Integration and language test matrix, hardening, whole-app docs, performance measurement, safety/credit/rollback and accessibility; AT-41–47, AT-53–55; release gates/traceability all actual, flags incomplete off |
| IMP-22 | 21; Deployment and public readme/demo/release assets, evidence manifest, genuine leaderboard/submission prep; exact version, owner authorizations, actual form and deadline; final handoff |

## Acceptance catalog

All 56 scenarios and their scoped status, implementation, test, evidence and remaining activation are in the [master closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) and machine-readable JSON.
