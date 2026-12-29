# Architecture diagrams — local and protected hosted boundaries

```mermaid
flowchart LR
  Person --> Browser[Browser UI / localStorage]
  Browser --> Domain[Deterministic domain module]
  Browser -->|Same origin cookie + CSRF| Http[Local Node HTTP]
  Http --> Adapter[Sarvam REST adapter]
  Adapter -->|HTTPS / fixed paths / private key| Sarvam[Sarvam APIs]
  Adapter --> Quota[Local reservation ledger]
  Browser -->|HTTPS member session| Cloud[Protected Vercel Node function]
  Cloud --> Auth[Supabase Auth and private RPC]
  Auth --> Store[Versioned workspace and scoped receipts]
  Cloud --> Adapter
  Cloud --> Worker[Separate signed worker grants]
```

```mermaid
sequenceDiagram
  actor U as User
  participant B as Browser
  participant A as Local API
  participant S as Sarvam
  participant D as Domain
  U->>B: Capture text or short WAV
  opt Explicit consent + live enabled
    B->>A: Validated capture or extraction
    A->>S: Bounded request
    S-->>A: Response
    A-->>B: Validated proposal or honest error
  end
  B->>D: Draft tasks and availability
  D-->>B: Candidate slots and backlog
  U->>B: Confirm exact version
  B->>D: Validate base and immutable work
  D-->>B: Accepted version
  B->>B: Save local state
```

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Preview: Validate and fit
    Preview --> Draft: Edit
    Preview --> Rejected: Reject
    Preview --> Accepted: Confirm base revision
    Accepted --> Draft: Check-in creates candidate
    Accepted --> Accepted: Repeat receipt no-op
```

```mermaid
flowchart TD
  Upload[Consented single PNG] --> Validate[Header and bounds]
  Validate --> Submit[Parse job]
  Submit --> Job[Session-scoped opaque ID]
  Job --> Poll[Bounded explicit status check]
  Poll --> Result[Completed page blocks]
  Poll --> Stop[Failure or local stop]
  Result --> Review[User reviews extracted text]
  Review --> Source[Save local source]
  Source --> Action[Reviewed task proposal]
```

```mermaid
flowchart TD
  Req[Provider request] --> Consent{Consent and session?}
  Consent -->|No| Deny
  Consent -->|Yes| Gate{Key, account flag, kill switch, cap?}
  Gate -->|No| Deny
  Gate -->|Yes| Reserve[Reserve one request on disk]
  Reserve --> Call[Fixed HTTPS, timeout, no retry]
  Call --> Result[Redacted trace and result]
  Call --> Error[Safe failure, reservation retained]
```

```mermaid
erDiagram
  WORKSPACE ||--o{ TASK : contains
  WORKSPACE ||--o{ PLAN_VERSION : history
  TASK ||--o{ SCHEDULE_SLOT : scheduled
  TASK }o--o{ TASK : prerequisite
  WORKSPACE ||--o{ DOCUMENT : owns
  DOCUMENT ||--o{ RECALL : supports
  WORKSPACE ||--o{ EXPENSE : confirms
  WORKSPACE ||--o{ MEMORY : opts_in
```

Diagrams describe as-built bounded local paths and the protected hosted artifact. Existing Supabase and public Vercel landing evidence are distinct from current candidate hosted verification; optional workers must run separately. No broker, autonomous paid background job or production capacity claim. Mermaid source is intended for GitHub; renderer availability is recorded in final verification.
