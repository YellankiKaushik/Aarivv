# Aariv

**Your day, in your own words.**

Aariv is a voice-first personal intelligence and execution workspace. Speak or type a thought, review structured tasks, approve a feasible schedule, act on the next best task, and adapt the plan as circumstances change. Knowledge, learning, family and expense workspaces feed the same reviewed action lifecycle.

[Live application](https://aarivv.vercel.app/) · [GitHub repository](https://github.com/YellankiKaushik/Aarivv) · [Documentation](docs/README.md) · [Current release status](docs/release/STATUS.md)

![Aariv's earlier mobile workspace with synthetic tasks](public/showcase/today.png)

*Actual earlier Aariv build with synthetic tasks, already included in the public product assets. This is illustrative, not proof of the current deployed commit.*

**Release:** 0.1.0 local release baseline. GitHub main and the public Vercel landing page are available. The genuine English Saaras–105B–Bulbul flagship and three-stage Windows Chromium acceptance are preserved. Protected hosted authentication, this candidate's hosted deployment and optional live integrations must be independently verified. See the [single current acceptance register](docs/release/DEVELOPMENT_CLOSURE_REGISTER.md).

## Contents

- [Problem and approach](#problem-and-approach)
- [Features](#features)
- [How Aariv works](#how-aariv-works)
- [Architecture and stack](#architecture-and-stack)
- [Sarvam AI](#sarvam-ai)
- [External integrations](#external-integrations)
- [Getting started](#getting-started)
- [Using Aariv](#using-aariv)
- [Configuration and deployment](#configuration-and-deployment)
- [Testing and quality](#testing-and-quality)
- [Security and responsible AI](#security-and-responsible-ai)
- [Repository structure](#repository-structure)
- [Release status and roadmap](#release-status-and-roadmap)
- [Contributing and attribution](#contributing-and-attribution)

## Problem and approach

Procrastination is often a planning problem: intentions are scattered across notes, documents, calendars and messages; decision fatigue makes even choosing what to do next difficult. Language barriers and unstructured personal planning deepen that fragmentation. Aariv converts knowledge and intent into **reviewable action**, rather than leaving the user with another conversation or another disconnected list.

Unlike a general chatbot, Aariv uses bounded inference to propose structured work, then a deterministic domain engine validates dates, durations, prerequisites and availability. The user approves the result, works in focus mode and controls subsequent changes. AI never silently schedules, sends, purchases or changes external data.

## Features

| Area | Implemented capability |
|---|---|
| Capture | Text and user-initiated recording, supported audio admission, editable transcript, manual fallback and optional Saaras transcription |
| Planning | Structured proposals, priorities, deadlines, dependency graph, reverse goals, realistic scheduling with backlog, next-best-action |
| Execution | Focus sessions, completion history, reviewed adaptive replanning, reminders and a shared action inbox |
| Knowledge | Text sources, reviewed bounded document intake, exact quoted evidence, local retrieval; guarded provider-assisted retrieval and translation |
| Learning | Source-linked assessments, adaptive recall, editable audio briefs/podcast segments; live narration requires authorization |
| Family | Reviewed reminders, draft messages and scoped task-sharing contract; no automatic communications |
| Expenses | Confirmed integer-paise ledger, budget limits, editable receipt suggestions; optional read-only Actual Budget integration |
| Access | Three interface languages (English, Hindi, Telugu), responsive workspace, PWA shell, anonymous synthetic demo, private hosted membership flow |
| Privacy | Local export/delete/reset, scoped cloud state, explicit processing and connector consent, quotas and reviewer isolation |

See [product requirements](docs/product/MASTER_PRD.md) and [user journeys](docs/product/UX_FLOW_SPEC.md). Physical-device and human-language fidelity, arbitrary complex document formats, continuous background sync, general collaboration networks and entitlement-dependent capabilities are not claimed as verified.

## How Aariv works

Speak → Transcribe → Understand → Review → Plan → Act → Adapt.

```mermaid
flowchart LR
  U["User: speak or type"] --> C["Admit input and consent"]
  C -->|Authorized audio| STT["Saaras transcription"]
  C -->|Text or manual| R["Editable capture"]
  STT --> R
  R -->|Authorized AI| AI["Sarvam 105B extraction"]
  R -->|Manual| V["Domain validation"]
  AI --> V
  V --> P["Deterministic dependency-aware schedule"]
  P --> H{"Human approval"}
  H -->|Edit or reject| R
  H -->|Approve| W["Workspace and focus"]
  W -->|Explicit audio| TTS["Bulbul guidance"]
  W --> A["Complete and adapt"]
  A --> P
  W --> S["Private persistence"]
```

The model produces proposals and source-grounded responses. The application, not the model, owns business validation, schedule feasibility, revision checks, persistence, permissions and approval.

## Architecture and stack

```mermaid
flowchart TB
  B["Browser PWA / landing and workspace"] --> D["Shared deterministic ES-module domain"]
  B --> L["Local Node HTTP: loopback"]
  B --> H["Vercel protected Node function"]
  H --> A["Supabase Auth and private RPC"]
  A --> DB["Scoped PostgreSQL state and receipts"]
  L --> P["Guarded Sarvam adapter"]
  H --> P
  L --> X["Reviewed external connectors"]
  H --> X
  H --> W["Signed optional worker grants"]
  W --> RT["Separate Python / SDK / Docker runtimes"]
```

| Technology | Role |
|---|---|
| Node.js 24, npm, native HTTP, ES modules | Dependency-free core, local server, tests and build tooling |
| HTML, CSS, JavaScript, Service Worker | Responsive frontend, manual workspace, limited public-asset caching |
| Sarvam REST and supported SDK contracts | Optional speech, reasoning, language and document services |
| Supabase Auth / PostgreSQL RPC | Existing private cloud project, identity, versioned storage, reservations and receipts |
| Vercel Build Output API v3 | Static allowlist and protected Node 24 dispatch |
| Python, Docker and optional SDKs | Isolated RTC, document preparation, browser review and Actual service |

The comprehensive [technical architecture](docs/architecture/DEEP_TECHNICAL_ARCHITECTURE.md), [data and interface contracts](docs/architecture/SYSTEM_DATA_CONTRACTS.md), [diagrams](docs/diagrams/ARCHITECTURE.md) and [ADRs](docs/adr/DECISIONS.md) describe actual implementation and external boundaries.

## Sarvam AI

| Product / model | Purpose and verified scope | Remaining activation |
|---|---|---|
| **Saaras v4** | **Genuine short English speech-to-text PASS**; bounded audio/batch adapter | Novel regional/device/batch/realtime checks |
| **105B** | **Genuine schema-valid English extraction PASS**; task/goal, coach and grounded roles | Novel multilingual and role-quality review |
| **Bulbul v3** | **Genuine English WAV guidance PASS, listened to**; reviewed source narration | Regional speech and novel podcast listening |
| Mayura v1 | Reviewed formal translation; synthetic contract | Approved real translation |
| Sarvam Translate v1 | Reviewed text and bounded document translation; synthetic contracts | Real semantic/layout verification |
| LID / transliteration | Explicit text identification and draft conversion | Novel live receipt |
| Document AI | Admitted pages, known-job polling and source review; synthetic contract and prior PDFium runtime | Genuine OCR and fidelity |
| Token Factory / EmbeddingGemma 2 | Public catalog and 105B evidence; allowlisted selected-source semantic ranking fixture | Actual embedding comparison |
| Prism | Typed intent/abstain fixture | Actual labeled benchmark |
| Dictate | Raw/cleaned short clip fixture | Original consented speech |
| Realtime speech | Bounded local/hosted streaming contracts and SDK health | Entitled worker and actual media |
| Managed Voice Agents | Scoped operator/SDK contracts | Authorized API/SDK entitlement and tool-free deployment |
| Content Studio | Reviewed short dubbing contract | Rights, entitlement, credits and actual job |
| Cowork | Reviewed manual handoff only | Documented supported interface and entitlement |
| Podcast Generator | Attributed WAV/dialogue source ports, local assembly | Novel authorized audio, no full upstream background service |

The [capability matrix](docs/integrations/sarvam/SARVAM_CAPABILITY_MATRIX.md) and [API contracts](docs/integrations/sarvam/SARVAM_INTEGRATION_SPEC.md) distinguish genuine receipt, simulated contract and unsupported scope. Do not replay the successful English flagship.

## External integrations

Notion has historical genuine scoped read/create/replay/update/reconciliation/cleanup evidence, and existing Supabase has historical actual schema/Auth/two-user isolation evidence. Vercel public landing availability is distinct from protected hosted acceptance. Calendar, RAGFlow, Actual Budget, Pipecat, LiveKit and Browser-Use have bounded implementations or runtime contracts and separate activation gates. The attributed podcast source ports are not a full upstream service. FamilyBridge and Tutor Starter require exact authorized upstream identities and licensing; independent local features are not those integrations.

See the [external integration register](docs/integrations/external/INTEGRATION_REGISTER.md) and [owner activation checklist](docs/release/OWNER_ACTIVATION.md).

## Getting started

Prerequisites: Node.js **24.x**, npm, Git, and a modern browser; normal Windows Chrome/Chromium for the automated browser harness. The core has no package dependencies and requires no API key, database or separate worker for review mode.

```powershell
git clone https://github.com/YellankiKaushik/Aarivv.git
cd Aarivv
npm ci --offline
npm run start:review
```

Open the anonymous [demo](http://127.0.0.1:4174/) and [manual workspace](http://127.0.0.1:4174/app). Review mode disables billable and external operations even when private configuration exists. Stop with Ctrl+C.

Normal local operation, with existing private configuration if applicable:

```powershell
npm start
```

Open http://127.0.0.1:4173/app. Live services are explicit opt-in; a configured key does not imply available credits, verified account access or entitlement. Do not expose the loopback server publicly.

```powershell
npm test
npm run build
npm run docs
npm run release:check
npm run release:vercel
node scripts/release-source-check.mjs
# Normal Windows PowerShell, compatible Chromium installed:
npm run test:ui-browser
```

The private original specifications are intentionally excluded from public clones. The tracked [normative metadata](docs/product/spec-contract.json) pins hashes, headings and all IDs; documentation/release tests verify the original files exactly when the owner provides them.

## Using Aariv

1. Explore the public synthetic journey; it requires no authentication or service requests.
2. Open the workspace and choose English, Hindi or Telugu in Settings.
3. Speak with explicit microphone permission or type in Capture. Review/edit the transcript; choose manual draft or explicitly authorized AI extraction.
4. Review titles, durations, priorities, deadlines and prerequisites. Select availability, preview the schedule and confirm the exact revision.
5. Start focus on a recommended action. Complete it, review the adaptive revision and approve only desired changes.
6. Explore Knowledge, Learning, Family and Expenses through the workspace menu. Review suggestions in the inbox rather than automatically accepting them.
7. Use Settings to review privacy controls, export or remove data.

See the [demo and operator guide](docs/guides/DEMO.md).

## Configuration and deployment

| Mode | Requirements |
|---|---|
| Local review | No credentials, synthetic local flows, all paid/external controls disabled |
| Normal local | Existing ignored `.env` optional; loopback only |
| Authorized Sarvam | Server-only `SARVAM_API_KEY`, explicit live/balance flags, existing day/session limits and separate consent |
| Protected hosted preview | Existing Supabase URL/publishable/secret keys, session HMAC, exact HTTPS origin, authorized membership; paid and optional connectors off initially |
| Production | Owner-approved verified preview, HTTPS, deployment protection and rollback plan |
| Optional services | Exact credentials, scope, runtime and separate activation per integration |

Use the [configuration template](.env.example), [credential reference](docs/guides/CREDENTIALS.md), [deployment guide](docs/deployment/VERCEL_DEPLOYMENT.md), [owner activation](docs/release/OWNER_ACTIVATION.md) and [operations runbooks](docs/runbooks/OPERATIONS.md). Never commit actual environment values, private receipts, user data, credentials or generated deployment output. Never copy the entire environment into Vercel.

The protected artifact uses the existing Vercel/Supabase pair. Local artifact checks are not hosted Auth verification, and the public landing page does not imply successful login or paid usage.

## Testing and quality

On 2026-12-29 the final repository candidate passed **259/259 JavaScript tests** both locally and in a clean publication-only copy, 117 module checks, local security and 68-file protected Vercel artifact checks. The original three-stage Windows Chromium acceptance is still valid: its 53-file fingerprint matches exactly, with zero paid calls. Python reruns were blocked by the Windows launcher in this environment; hosted protected acceptance remains pending. Results and fingerprint are maintained in [release status](docs/release/STATUS.md) and the [evidence index](docs/evidence/manifest.md).

- **Automated:** pure domain, authorization, state, input validation, quota and contract regressions (nonbillable).
- **Synthetic integration:** mocked vendor/Auth responses, not genuine external verification.
- **Browser acceptance:** real Chromium at responsive widths, multilingual UI, denied microphone, login fixture and recovered extraction (zero paid calls).
- **Genuine provider:** distinct authorized receipts for the bounded English flagship; new calls require explicit budget approval.
- **Hosted production:** independent protected preview, authorized real account isolation and rollback/restore verification.

See [reproducible verification](docs/testing/TESTING_AND_EVALUATION.md). No production SLA, population effectiveness or unmeasured performance claim.

## Security and responsible AI

Local mode is loopback only. Hosted operations use exact origins, Secure/HttpOnly sessions, CSRF, scoped member state, revision checks, durable quota reservations and explicit consent. Reviewer privileges are separately bounded and expiry-controlled. Private inputs are selected and validated before a provider call; model output is untrusted until schema/source validation and user review. No unattended retries after uncertain dispatch, auto-payments, auto-sends or unrestricted tool execution.

See [security model](docs/security/SECURITY_AND_PRIVACY.md) and [responsible disclosure](SECURITY.md).

## Repository structure

```text
Aarivv/
├── server.mjs                 # Native local HTTP entry point
├── src/                       # Domain, orchestration, intelligence and admission
├── public/                    # Landing, workspace, PWA and licensed browser assets
├── api/                       # Local/provider and connector contracts
├── cloud/                     # Protected Auth, storage, provider and connector handling
├── integrations/              # Optional isolated SDK/worker implementations
├── services/                  # Runtime services and Docker recipes
├── deployment/supabase/       # SQL migrations and verification resources
├── scripts/                   # Development, review and operator tools
├── tests/                     # Nonbillable regression suite
├── licenses/                  # Retained third-party license texts
└── docs/
    ├── product/               # Requirements, UX and normative metadata
    ├── architecture/          # Detailed architecture and data contracts
    ├── guides/                # User/operator configuration
    ├── integrations/          # Sarvam and external capability reference
    ├── deployment/            # Existing-project deployment procedures
    ├── security/              # Privacy and security boundaries
    ├── development/           # Traceability, provenance and migration map
    ├── testing/               # Reproducible verification and NFRs
    ├── release/               # Current status, closure and owner activation
    ├── evidence/              # Observed historical results
    ├── adr/ diagrams/ runbooks/
    └── archive/               # Superseded narratives, never current instructions
```

The stable [source attribution reference](docs/SOURCE_REUSE.md) remains at the docs root to preserve runtime provenance. See the [documentation index](docs/README.md) and [migration map](docs/development/MIGRATION_MAP.md).

## Release status and roadmap

Core bounded local workflow and responsive UI are verified. The genuine English flagship and prior Notion/Supabase evidence are retained. Optional services, regional-language quality, physical accessibility, actual hosted reviewer access, production restore and operational measures remain separate gates. Broader unsupported formats, background sync, community network and unestablished vendor interfaces are not advertised as complete.

The [current acceptance register](docs/release/DEVELOPMENT_CLOSURE_REGISTER.md) is the master 56-requirement view. The [owner checklist](docs/release/OWNER_ACTIVATION.md) is the definitive activation sequence.

## Contributing and attribution

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Preserve the one canonical task model, explicit consent, provenance, verified evidence and traceability. Use nonbillable development checks; do not dispatch provider requests or deploy without approval.

Aariv selectively adapts owner-authorized source from **Hazlo-OpenSource, Retraza-Kaaush, Reverse-Engg-VibeSprint and VaaniPlan**, and selected Apache-licensed components of the official **Sarvam AI Cookbook** podcast example. The [exact source provenance](docs/SOURCE_REUSE.md), [third-party notices](THIRD_PARTY_NOTICES.md), [Hazlo MIT license](licenses/Hazlo-MIT.txt), [Sarvam Cookbook Apache 2.0 license](licenses/Sarvam-Cookbook-Apache-2.0.txt) and [LiveKit browser license](public/vendor/livekit-LICENSE.txt) describe what is actually reused, not whole upstream integrations.

No project-wide redistribution license has been selected by the owner. Public visibility does not grant additional rights, and organizer source-reuse eligibility and optional transitive licenses need review before wider distribution.

Thanks to Sarvam AI, the upstream projects and the open-source tools that support this work. These acknowledgements do not imply affiliation, partnership or endorsement.
