# Thai Documentation Project SOP Visual

Last updated: 2026-06-26

This visual SOP summarizes the current Thai documentation workflow. `WORKFLOW_GUIDANCE.md` remains the source of truth for detailed rules.

## 1. Project Architecture

```mermaid
flowchart TD
  User["User"] --> MC["Workflow Creation / Master Control"]

  MC --> AM["Shipment Tracker / Automation Monitoring"]
  MC --> Dispatch["Document Dispatch"]
  MC --> Mail["Mail Assistant / Mail Handling"]
  MC --> DCpool["Document Creation Pool"]
  MC --> Auditpool["Document Checking Pool"]
  MC --> Ledger["Ledger Management"]
  MC --> Consult["Consulting"]

  Dispatch --> DCpool
  Dispatch --> Auditpool

  DCpool --> DC1["Document Creator 1\nPrimary / ultra-high reasoning"]
  DCpool --> DC2["Document Creator 2\nBackup / high reasoning"]
  DCpool --> DC3["Document Creator 3\nOverflow / high reasoning"]
  Auditpool --> A1["Audit Assistant 1\nPrimary / ultra-high reasoning"]
  Auditpool --> A2["Audit Assistant 2\nBackup / high reasoning"]

  KB["Shared Knowledge Libraries"] --> MC
  KB --> AM
  KB --> Dispatch
  KB --> Mail
  KB --> DCpool
  KB --> Auditpool
  KB --> Ledger
  KB --> Consult

  KB --> WFG["WORKFLOW_GUIDANCE.md"]
  KB --> SOP["SOP Library"]
  KB --> CR["Customer Rules"]
  KB --> TPL["Templates"]
  KB --> LL["Lessons Learned"]
  KB --> SC["Special Cases"]
```

## 2. Shipment File Routing

```mermaid
flowchart TD
  Incoming["Incoming file / email attachment"] --> Identify["Identify invoice, booking, customer, salesperson"]
  Identify --> Confidence{"High confidence?"}
  Confidence -- "No" --> UserCheck["Ask user to verify uncertain fields"]
  UserCheck --> Identify

  Confidence -- "Yes" --> Active{"Shipment canceled?"}
  Active -- "Yes" --> RootArchive["Root Archive/<Shipment Folder>"]
  Active -- "No" --> ShipmentPath["Shipments/<Salesperson>/<Customer>/<Shipment Folder>"]

  ShipmentPath --> Input["Input: source files"]
  ShipmentPath --> Staging["Output/check staging: drafts pending user confirmation"]
  ShipmentPath --> Output["Output: user-confirmed final documents"]
  ShipmentPath --> LocalArchive["Archive: old/replaced/duplicate files"]

  Input --> BC["Booking Confirmation"]
  Input --> Details["Complete shipping details"]
  Input --> Seal["Container and seal file"]
  Input --> ISF["ISF information file"]
```

## 3. Document Creation Trigger SOP

```mermaid
flowchart TD
  Source["Source file becomes available"] --> FileType{"File type"}

  FileType -- "Complete shipping details" --> CIPL_SI["CIPL + SI task"]
  FileType -- "Container and seal file" --> VGM["VGM task"]
  FileType -- "ISF file" --> ISFDoc["ISF task"]

  CIPL_SI --> Entry{"Entry point"}
  VGM --> Entry
  ISFDoc --> Entry

  Entry --> AMEntry["Automation Monitoring\nrefresh monitor if source affects status"]
  Entry --> DispatchEntry["Document Dispatch"]
  AMEntry --> DispatchEntry

  DispatchEntry --> Packet["Build task packet:\nsource files + active template registry/path + risks"]
  Packet --> DC["Document Creation Pool"]

  DC --> PrimaryAvailable{"Document Creator 1 available?"}
  PrimaryAvailable -- "Yes" --> DC1Assign["Assign to Document Creator 1\nultra-high reasoning"]
  PrimaryAvailable -- "No" --> BackupAvailable{"Document Creator 2 available?"}
  BackupAvailable -- "Yes" --> DC2Assign["Assign to Document Creator 2\nhigh reasoning"]
  BackupAvailable -- "No" --> DC3Assign["Assign to Document Creator 3\nhigh reasoning overflow"]

  DC1Assign --> Create["Create draft document"]
  DC2Assign --> Create
  DC3Assign --> Create

  Create --> SelfCheck["Creation self-check note"]
  SelfCheck --> DispatchReview["Return draft + self-check to Document Dispatch"]
  DispatchReview --> Audit["Document Checking Pool reviews actual draft files"]

  Audit --> Issue{"Issue or question?"}
  Issue -- "Yes" --> NeedUser{"User confirmation needed?"}
  NeedUser -- "Yes" --> AskUser["Ask user"]
  NeedUser -- "No" --> ErrorCard["Return field-specific error card"]
  AskUser --> Rework{"User clearly requires change?"}
  Rework -- "Yes" --> ErrorCard
  ErrorCard --> BackToDC["Document Dispatch returns rework task"]
  BackToDC --> Create

  Issue -- "No" --> CheckApprove["Checking approval:\nready for user confirmation"]
  Rework -- "No" --> CheckApprove
  CheckApprove --> UserConfirm["User confirms or prior final authorization exists"]
  UserConfirm --> Final["Place final document in Output"]
  Final --> NotifyAM["Notify Automation Monitoring to update workbook/status"]
  Final --> PoolSync["Final-output pool sync"]
```

## 4. Monitoring And Notification Levels

```mermaid
flowchart TD
  Change["New rule / shipment status / file update"] --> Level{"Notification level"}

  Level -- "A: global rule change" --> MCReview["Workflow Creation reviews/writes global rule"]
  Level -- "B: shipment-specific status" --> Target["Notify directly affected blocks only"]
  Level -- "C: ordinary folder or record update" --> RecordOnly["Write central record only"]

  MCReview --> Central["Update central records"]
  Target --> Central
  RecordOnly --> Central

  Central --> WFG["WORKFLOW_GUIDANCE.md"]
  Central --> Pending["outputs/pending_updates.md"]
  Central --> FolderRules["Shipments / Archive / Templates README files"]
```

## 5. Knowledge Consolidation Loop

```mermaid
flowchart TD
  Weekly["Weekly consolidation"] --> Extract["Extract reusable rules, workflows, lessons, best practices, special cases"]
  Extract --> LongTerm{"Useful six months later?"}
  LongTerm -- "No" --> ArchiveOnly["Keep as working history or monthly archive"]
  LongTerm -- "Yes" --> Libraries["Write to permanent libraries"]

  Libraries --> SOP["SOP Library"]
  Libraries --> Customer["Customer Rules"]
  Libraries --> Templates["Templates"]
  Libraries --> Lessons["Lessons Learned"]
  Libraries --> Cases["Special Cases"]
  Libraries --> KB["Knowledge Base"]

  Monthly["Monthly archive on day 1"] --> Check{"Knowledge completeness check"}
  Check -- "Incomplete" --> Stop["Stop archive / cleanup"]
  Stop --> Fill["Complete missing knowledge first"]
  Fill --> Check
  Check -- "Complete" --> ArchiveChats["Archive or clean old chat context"]
  ArchiveChats --> LeanContext["Keep only active shipments, current tasks, latest instructions"]
```

## 6. Quick Operating Rules

- Important knowledge belongs in permanent libraries, not only in chat history.
- `WORKFLOW_GUIDANCE.md` is the central policy file.
- Only Workflow Creation / Master Control may write global rules into `WORKFLOW_GUIDANCE.md`.
- Use `outputs/pending_updates.md` only for active temporary status that can affect the next action.
- Use `Templates/<Customer>/README.md` as the active template registry when that customer folder has one.
- Use `Customer Rules/<Customer>.md` for customer-specific rules.
- Use `Shipments/<Salesperson>/<Customer>/<Shipment Folder>/Input|Output|Archive` for active shipments.
- Use root `Archive/` only for canceled whole shipments.
- Low-confidence extraction must be sent to the user for confirmation.
- Do not duplicate one task to multiple parallel threads unless the user asks for parallel review or a documented urgent exception requires it.
- Document Creation and Document Checking pools use high reasoning by default; Document Creator 1 and Audit Assistant 1 are priority lanes with ultra-high reasoning.
- Formal `Output` placement requires user confirmation or prior final-placement authorization.
- Master Control should sometimes provide a visual all-block status board, especially after major syncs, urgent exceptions, or block outages.

## 7. All-Block Status Board Template

Use this template when the user asks for a visual status or when the project has many moving parts:

```mermaid
flowchart LR
  MC["Workflow Creation / Master Control\nState: <state>"] --> AM["Shipment Tracker / Automation Monitoring\nState: <state>"]
  MC --> Dispatch["Document Dispatch\nState: <state>"]
  Dispatch --> DC["Document Creation Pool\n1 primary xhigh:<state> 2 high:<state> 3 high:<state>"]
  Dispatch --> Audit["Document Checking Pool\n1 primary xhigh:<state> 2 high:<state>"]
  MC --> Mail["Mail Assistant\nState: <state>"]
  MC --> Ledger["Ledger Management\nState: <state>"]
  MC --> Consult["Consulting\nState: <state>"]
```

State labels should be short: `Idle`, `Working`, `Waiting user`, `Blocked`, `System issue`, `Needs sync`, or `Unknown / not refreshed`.
