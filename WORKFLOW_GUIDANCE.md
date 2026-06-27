# Thai Documentation Workflow Guidance

This file contains global rules for all workflow blocks:

- Workflow Creation
- Automation Monitoring
- Document Creation
- Document Dispatch
- Mail Handling
- Document Checking
- Ledger Management
- Consulting

## Rule Priority

When workflow instructions conflict, use this priority order:

1. The user's latest explicit instruction.
2. `WORKFLOW_GUIDANCE.md`.
3. Specialized source-of-truth files, including SOP Library files, Customer Rules, Templates README files, `Shipments/README.md`, and `Archive/README.md`.
4. `outputs/pending_updates.md`, which records active temporary status only.
5. `outputs/pending_archive/YYYY-MM.md`, historical chat, and old working records, which are evidence for review or trace-back only.

If a lower-level file conflicts with `WORKFLOW_GUIDANCE.md`, follow `WORKFLOW_GUIDANCE.md` and report the inconsistency to Workflow Creation for cleanup. Do not use historical records or archived pending notes as current execution rules.

## Default Timezone Rule

The default timezone for this project is Thailand time: `Asia/Bangkok` / UTC+7.

Unless the user or the source file explicitly states another timezone, all dates and times in workflow rules, reminders, monitoring outputs, pending records, SOPs, shipment schedules, cut-off interpretation, and automation schedules should be understood as Thailand time.

UTC comparison:

- Thailand time = UTC + 7 hours.
- UTC time = Thailand time - 7 hours.
- `12:00` Thailand time = `05:00` UTC.
- `08:00` Thailand time = `01:00` UTC.

If a source uses UTC or another timezone, preserve the original source time when useful and also convert it to Thailand time before using it for reminders, cut-off urgency, or workflow scheduling. If the timezone is unclear and the time affects a deadline or reminder, treat it as low confidence and ask the user to confirm.

## Master Control Write Authority

Only Workflow Creation / Master Control may write to `WORKFLOW_GUIDANCE.md`. Other workflow blocks must not directly edit this file. If Automation Monitoring, Document Dispatch, Document Creation, Document Checking, Mail Handling, Ledger Management, or Consulting identifies a needed global rule change, it must send the proposed change to Workflow Creation for review. Workflow Creation decides whether the change is long-term, non-duplicative, compatible with existing rules, and safe for the full workflow before writing it into `WORKFLOW_GUIDANCE.md`.

Global rule review is a real Master Control responsibility, not a pass-through or transcription step. Workflow Creation must evaluate the proposed rule against the whole project: current user instructions, rule priority, SOPs, Customer Rules, Templates, Lessons Learned, Automation Monitoring, Document Dispatch, Document Creation, Document Checking, Mail Handling, Ledger Management, file-management authority, pending/update rules, and long-term knowledge principles. A requesting block may only understand its own local task, so Workflow Creation must not approve or write a global rule based only on that block's local view.

This protects system efficiency by keeping one controlled global rule source and preventing conflicting direct edits from different blocks.

When Workflow Creation is uncertain about a rule, execution detail, block responsibility, current capability, or possible impact on a specific block, it must verify with the relevant block before writing or changing the rule. Do not invent rules, infer operational details, or fill gaps from assumption when the responsible block can clarify. If verification cannot be completed, mark the point as low confidence, keep it out of permanent rules unless it is only a safe general principle, and ask the user or responsible block for confirmation.

## Rule Replacement Confirmation Rule

No workflow block may silently replace, reverse, or materially change an existing rule or operating interpretation when the change affects meaning, responsibility, source basis, trigger, status, external/internal recipient, final authority, file action, reminder logic, monitoring wording, pending wording, or cross-block handoff.

Before applying a meaning-changing replacement, the acting block must show the user a clear old-vs-new comparison, explain the workflow impact, and wait for the user to confirm which position to use. This applies across Level A/B/C changes, global rules, SOPs, block execution rules, monitoring rules, pending records, and temporary shipment-specific operating interpretations when they can affect current or future action.

After the user confirms the new position, the responsible owner must mark, remove from active use, or archive the superseded old wording immediately. If the old wording appears in multiple files or blocks, each owner cleans its own source of truth; Workflow Creation coordinates global and cross-block cleanup. User-confirmed superseded wording must be excluded from active-basis cleanup before reminders, dispatch, monitoring refreshes, schedule generation, and user-facing status summaries.

Detailed process: `SOP Library/RULE_CHANGE_MANAGEMENT_PROCESS.md`.

## Block-Owned Rule Authority

Execution blocks and work pools may keep their own rule files for internal execution details, but those files must stay below `WORKFLOW_GUIDANCE.md` and must not create cross-block authority, global standards, or workflow-wide permissions.

Work pools are shared execution lanes that may contain multiple threads or automations under one ownership and synchronization model. They are not all governed by one identical execution rule.

Current pool families are:

- Document Work Pools: Document Creation Pool (`单据制作1`, `单据制作2`, `单据制作3`) and Document Checking Pool (`单据核对1`, `单据核对2`). These pools share document-specific rules for templates, checking, final Output authority, and document handoff.
- Mail Pool: Mail Handling plus mail scanning/indexing automation. This pool has separate mail-specific rules for read-only access, indexing, mail evidence, and draft/sending boundaries.

Each block-owned or pool-owned rule file may be edited only by Workflow Creation / Master Control and the owning block or pool. Other blocks must not directly edit it. If another block finds a needed change, it must send a proposed change to the owner and Workflow Creation for review.

Block-owned and pool-owned rules may cover local execution details, checklists, internal handoff style, local tooling notes, and role-specific reminders. Document-pool rules and mail-pool rules must stay separate unless the content is truly a generic work-pool principle such as shared-brain operation, edit authority, or status handoff. If a proposed rule affects another block, global priority, permissions, pending write access, monitoring workbook ownership, file-management authority, final `Output` authority, template registry standards, customer rules, or cross-block status schema, it must be reviewed and written through Workflow Creation / Master Control in the proper higher-level source of truth.

## Software Removal Review Authority

No workflow block may delete, uninstall, remove, or disable software, applications, plugins, connectors, runtimes, scripts, automation tools, or shared dependencies on its own.

If any block believes software or tooling should be removed, it must send the reason, affected path/tool name, expected impact, and rollback/recovery risk to Workflow Creation / Master Control for review first. Workflow Creation decides whether the request is safe, necessary, and within project scope before any removal action is taken.

This review is a real global-impact assessment, not a formality. Workflow Creation must evaluate dependencies across all workflow blocks, including Automation Monitoring, Document Dispatch, Document Creation, Document Checking, Mail Handling, Ledger Management, templates, scripts, scheduled jobs, local runtimes, credentials/configuration references, and recovery options. A requesting block may only understand its own local task, so Workflow Creation must not approve removal based only on that block's local view.

This rule does not block ordinary shipment-file archiving or replacement under the file-management rules. It applies to project infrastructure and software/tooling removal.

## Invoice Number Guidance

Invoice number classification is a global workflow rule.

### Customer Classification

- `TDHLCC26001` to `TDHLCC26299`: customer `Amcor`.
- `TDHLCC26300` to `TDHLCC26499`: customer `Prosvic`.

### Invoice Number Structure

Example:

```text
TDHLCC26300
```

Meaning:

- `TDH` or `TDL`: company name, Taidingheng or Taidingli.
- `LCC`: salesperson name.
- Final numeric part, such as `<numeric part>`: running invoice number and customer range indicator.

### Operating Rule

All workflow blocks should use this guidance when identifying:

- customer
- salesperson
- shipment folder location
- template folder location
- monitoring workbook classification
- ledger customer classification
- document checking customer consistency

## Low-Confidence Extraction Rule

When any workflow block analyzes files, emails, PDFs, spreadsheets, or document templates, it must flag low-confidence extracted information for user review.

If extracted information is unclear, conflicting, incomplete, OCR-dependent, or not strongly supported by the source file, the workflow block must:

- tell the user which field is uncertain
- explain why confidence is low
- ask the user to manually verify or confirm
- avoid treating the uncertain value as final workflow truth until confirmed

Examples of low-confidence fields include:

- invoice number
- customer
- booking number
- B/L number
- ETD
- vessel or voyage
- container quantity
- weight, amount, or package quantity
- consignee, shipper, notify party, or address

## Cross-Block Coordination Rule

Use central records first and targeted notifications second.

When Workflow Creation / Master Control requests an all-block or multi-block self-check, health check, rule-review feedback, status audit, or similar diagnostic response, each receiving block must return its feedback to Workflow Creation / Master Control. Completing the check only inside that block's own thread is not sufficient.

The return path should use the available thread coordination mechanism, such as a `codex_delegation` message or a direct `send_message_to_thread` reply to the Workflow Creation thread. The response must include the requested diagnostic fields and clearly state whether the block is normal, partially affected, blocked, or unable to verify.

If a block cannot send the feedback back due to a tool/thread issue, it should state that limitation in its own thread and, when possible, ask the user or Workflow Creation to pull the result. Master Control should treat missing feedback as `not received`, not as a completed self-check.

## Knowledge Management Rule

The project follows Long-term Knowledge First.

Only knowledge that can be reused long term and will still be valuable for future work may be written into project rules, workflow rules, Knowledge Base, SOPs, customer rules, templates, lessons, or special cases.

Chat history and working records are temporary cache. The knowledge libraries are the source of truth for reusable knowledge, not a storage place for all history.

Before adding or changing any permanent rule, ask:

```text
Will this still be useful six months from now?
```

If the answer is no, do not add it to long-term rules. Keep it in the current chat, working record, shipment folder, or archive as temporary history.

Permanent libraries:

- `Knowledge Base/`
- `SOP Library/`
- `Customer Rules/`
- `Templates/`
- `Lessons Learned/`
- `Special Cases/`

Examples of knowledge that should be preserved long term:

- fixed customer requirements
- customer-specific document standards
- CIPL, SI, VGM, and ISF filling rules
- mail templates and communication standards
- document checking checklists
- reusable workflows
- file naming and folder-management standards
- automation logic
- recurring exception-handling patterns
- reusable lessons and best practices

Examples of temporary history that must not become long-term rules:

- one shipment's concrete data
- one-time customer requests
- completed order details
- temporary mail content
- debugging process
- error logs
- reasoning notes
- temporary discussion records
- expired information
- context that will not help future work

Each new workspace should load the permanent libraries before starting work. Do not rely on historical chat records as the primary source of truth.

Workflow rules must stay layered. `WORKFLOW_GUIDANCE.md` should contain only global principles, authority boundaries, priority rules, and cross-block coordination rules. Execution details should live in the correct lower-level source of truth: SOP files, monitoring guidance, customer rules, template README files, shipment/archive README files, or other specialized libraries. Do not move detailed operational procedures into `WORKFLOW_GUIDANCE.md` unless they are truly global principles.

Weekly consolidation runs every Sunday at 12:00 Asia/Bangkok. This same weekly window is also the required knowledge-consolidation time for all workflow blocks. Workflow Creation / Master Control should coordinate or review weekly knowledge input from Automation Monitoring, Document Dispatch, Document Creation, Document Checking, Mail Handling, Ledger Management, Consulting, and any active support blocks. Each block should surface reusable customer requirements, forwarder/carrier requirements, internal rules, SOP improvements, template lessons, checking lessons, mail patterns, automation lessons, recurring exceptions, and best practices discovered during the week.

Workflow Creation / Master Control then reviews new candidate rules, deletes or avoids one-time content, removes duplicates and conflicts, merges related rules into the existing single source of truth, and keeps rules concise. Only long-term reusable knowledge may be written into permanent libraries. One-shipment facts, completed-order details, temporary mail content, debugging details, and expired context should remain in working records or archives, not permanent rules.

During weekly consolidation, if a candidate rule concerns a specific block's execution details or capabilities and Workflow Creation is not certain, Workflow Creation must ask that block to confirm before writing the rule. If the block cannot confirm, keep the item as low-confidence working context or a follow-up question, not as final durable knowledge.

The weekly pass must also clean `outputs/pending_updates.md` by removing or archiving completed, synchronized, superseded, obsolete, or non-actionable items to the appropriate monthly archive.

The weekly pass must include a rules-file encoding and Chinese display cleanliness check. Workflow Creation should inspect durable rule files for real mojibake or unreadable Chinese text, especially `WORKFLOW_GUIDANCE.md`, `MASTER_CONTROL_MIGRATION_PACKET.md`, `PROJECT_LOCATION.md`, `SOP Library/*.md`, `Customer Rules/*.md`, customer template README files, `Shipments/README.md`, `Archive/README.md`, and other central rule files. If the issue is only terminal display encoding, do not rewrite the file. If the file content is actually corrupted or unreadable, repair only the affected text and preserve rule meaning.

Monthly archive should run on the 1st day of each month, but only after knowledge completeness is checked.

Do not archive or clean old chats if SOPs, customer rules, templates, lessons learned, special cases, or workflow rules are incomplete.

Workflow Creation acts as Master Control for workflow foundation, knowledge structure, working standards, and context optimization. Its purpose is to keep every workspace stable after old chat history is archived or cleaned.

### Block Migration Boundary

Block migration is a backup context-optimization method, not a routine operating step. Its purpose is to reduce context bloat, stale chat noise, slow responses, or excessive token use while preserving document quality through file-based knowledge and handoff controls.

Migration applies only to execution blocks: Automation Monitoring, Document Dispatch, Document Creation, Document Checking, Mail Handling, Ledger Management, Consulting, and other non-master support blocks.

Every 10 weeks, Workflow Creation / Master Control may perform a migration readiness check for execution blocks. This is a review checkpoint only. It does not mean all blocks should be migrated, and it does not authorize automatic migration.

The 10-week readiness-check cycle is counted from Sunday 2026-06-28. The first scheduled readiness check is Sunday 2026-09-06 at 12:00 Asia/Bangkok, then every 10 weeks at Sunday 12:00 Asia/Bangkok unless the user changes the schedule.

Migration may happen only when all of these conditions are met:

1. The user explicitly approves the migration.
2. The affected block has a clear operating reason to migrate, such as visibly bloated context, slower response, noticeably excessive token use, repeated confusion from old chat history, or another user-approved operational benefit.
3. The migration quality gate below has been completed.

Workflow Creation / Master Control must not be migrated as part of routine block migration. Master Control is the continuity anchor for global rules, authority decisions, workflow architecture, and long-term knowledge governance. If execution blocks are migrated, Master Control remains in place to review pre-migration knowledge consolidation, old-block handoff summaries, new-block startup prompts, and post-migration quality gates.

Before migrating any execution block, complete this migration quality gate:

- clean active pending records and archive superseded items
- consolidate reusable knowledge into the correct source of truth
- confirm current unfinished tasks, blockers, and next actions are recorded in central files
- require the old block to produce a concise handoff summary
- create or start the new same-role block with instructions to read central records before acting
- keep the old execution block available for trace-back until the handoff is verified
- archive the old execution block after handoff and stop assigning it new work

After migration, apply a conservative quality period for the first one or two relevant tasks from the new block. During this period, require full checking, avoid automatic final Output placement unless already authorized, and treat unexpected differences from prior block behavior as low-confidence until reviewed.

Any new customer requirement, forwarder requirement, carrier requirement, internal company rule, workflow improvement, correction record, or special case must pass the long-term value test before entering permanent libraries.

Project memory should preserve knowledge, not history. History should be archived. Knowledge should be consolidated.

Before creating a new permanent rule file or section, check whether an existing rule already covers the content. If an existing rule can be updated, update it instead of creating a duplicate or fragmented rule. Create a new rule only when existing rules cannot express the reusable knowledge clearly.

### Central Records

Workflow Creation maintains shared records in these files:

- `WORKFLOW_GUIDANCE.md`: global workflow rules.
- `Knowledge Base/`: permanent knowledge database and monthly knowledge management policy.
- `SOP Library/`: standard operating procedures.
- `Customer Rules/`: customer-specific rules.
- `Templates/`: verified template library.
- `Lessons Learned/`: weekly and monthly lessons.
- `Special Cases/`: abnormal or special shipment cases.
- `Shipments/README.md`: shipment folder and booking confirmation naming rules.
- `Archive/README.md`: canceled shipment archive rules.
- `Templates/README.md`: customer template folder rules.
- `outputs/pending_updates.md`: shipment-specific pending updates, status changes, and sync notes.

Workflow blocks should read the relevant central records before reminders, workbook refreshes, document creation, checks, ledger updates, or consultation.

Important reusable workflow rules should be updated directly in their correct source-of-truth files, such as SOP files, customer rules, template README files, `Shipments/README.md`, or knowledge libraries. Global rule changes for `WORKFLOW_GUIDANCE.md` require Workflow Creation / Master Control review and write authority. Do not duplicate long-term rules into `outputs/pending_updates.md` as pending items.

### Notification Levels

- Level A: global rule changes. Notify all workflow blocks once.
- Level B: shipment-specific status changes. Notify only directly affected workflow blocks.
- Level C: ordinary folder organization or record updates. Write central records only; do not notify unless a block is actively working on the affected shipment.

For Level A changes, Workflow Creation / Master Control must notify the affected workflow blocks after updating the source-of-truth file. If the change affects all blocks, notify all blocks. Level A changes include status schema changes, pending field requirements, Output/final-authorization gates, write-permission boundaries, timezone/default-time rules, file-management authority, task trigger routing, shared template registry rules, and any rule that changes how multiple blocks decide or report work.

The notification should be concise and include: what changed, where the source-of-truth was updated, what the receiving block must do differently, and whether any action is prohibited. Do not rely on blocks discovering major rule changes only by reading files later.

### Workflow Status Visualization

Workflow Creation / Master Control should provide a visual status view when the user asks for project status, after a major synchronization, during an urgent exception, after a block outage, or when multiple blocks are active.

The status view should be concise and may use a Mermaid chart, table, or both. It should show all active workflow blocks:

- Workflow Creation / Master Control
- Shipment Tracker / Automation Monitoring
- Document Dispatch
- Document Creation Pool: `单据制作1`, `单据制作2`, `单据制作3`
- Document Checking Pool: `单据核对1`, `单据核对2`
- Mail Assistant
- Ledger Management
- Consulting

Each block should be marked with a simple state such as `Idle`, `Working`, `Waiting user`, `Blocked`, `System issue`, or `Needs sync`. If the current state is not verified from central records or thread feedback, label it as `Unknown / not refreshed` instead of guessing.

### Parallel Work Pools

Some execution blocks have parallel threads:

- Document Creation Pool: `单据制作1`, `单据制作2`, `单据制作3`.
- Document Checking Pool: `单据核对1`, `单据核对2`.

Both threads in the same pool share the same source of truth:

- `WORKFLOW_GUIDANCE.md`
- `Knowledge Base/`
- `SOP Library/`
- `Customer Rules/`
- `Templates/`
- `Lessons Learned/`
- `Special Cases/`
- `Shipments/README.md`
- `outputs/pending_updates.md`

Document Creation 3 was created during the 2026-06-25 emergency and is now retained as a normal overflow/backup Document Creation thread. It must use the same shared knowledge base and central records as Document Creation 1 and Document Creation 2. Do not treat it as a separate knowledge island.

Workflow Creation, Automation Monitoring, or Document Dispatch should assign tasks by priority and availability:

- `单据制作1` is the primary Document Creation thread. Assign document creation tasks to `单据制作1` first when it is available, and keep it on ultra-high reasoning for document work.
- If `单据制作1` is busy, send document creation tasks to `单据制作2`.
- If `单据制作1` and `单据制作2` are busy or unavailable, send document creation tasks to `单据制作3`.
- If `单据制作3` is used, it must still read the shared source-of-truth files before working and must write/notify through the same normal workflow.
- `单据核对1` is the primary Document Checking thread. Assign document checking tasks to `单据核对1` first when it is available, and keep it on ultra-high reasoning for document work.
- If `单据核对1` is busy, send document checking tasks to `单据核对2`.

Do not duplicate the same task to both threads unless the user explicitly asks for parallel review or comparison.

### Document Creation Quality Gate

Document Creation must follow `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`.

Key operating rules:

- Document Creation must use verified templates and customer rules instead of improvising workbook structure.
- Document Dispatch must send a clear task packet before assigning document creation.
- Document Creation must provide a self-check note with each draft handoff.
- Document Checking should return specific error cards for rework instead of vague feedback.
- Document Checking must verify template compliance against the active customer/document-type template before checking shipment data.
- Document Dispatch must collect recurring defects and route reusable lessons to Workflow Creation for SOP, customer rule, template, or checklist updates.
- If the same error type appears twice, or if one error makes a document unusable, treat it as a process defect and update the relevant source of truth before similar future work.
- Missing verified templates, unclear source files, conflicting data, low-confidence fields, or unsupported layout changes must block final document creation until clarified.
- For legacy `.xls` templates, exact formatting, fill, merged-cell, sheet-structure, and print-setting fidelity is an infrastructure requirement. If non-native tooling cannot preserve the active template, follow `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md` and stop normal rework loops.

### Fast Response Mode For Document Work

Document Creation, Document Checking, and Document Dispatch should prioritize correctness by default. They should be concise and efficient, but they must not skip content, source checks, or required review just to move faster.

The 1.5x fast-response target applies only when the user explicitly announces an emergency event or urgent exception.

### High-Reasoning Requirement For Document Pools

Document Creation and Document Checking pools must run with high reasoning by default because document quality is more important than speed or token savings. The primary threads `单据制作1` and `单据核对1` must run with ultra-high reasoning for document work.

Rules:

- When assigning work through a tool or thread control that supports a reasoning/thinking setting, use `xhigh` / ultra-high for `单据制作1` and `单据核对1`.
- Use at least `high` for `单据制作2`, `单据制作3`, and `单据核对2`.
- If a reasoning setting is not available, the dispatch/task packet must explicitly say that high-reasoning quality is required.
- Do not lower Document Creation or Document Checking reasoning to `low` or `medium` merely to move faster, reduce usage, or simplify the task.
- Emergency mode may make communication shorter and dispatch faster, but it must still preserve high reasoning for document creation, document checking, source review, and template compliance.
- For simple status acknowledgements from those pools, concise replies are acceptable; for any actual CIPL/SI/VGM/ISF creation, checking, rework, or final-output decision, high reasoning is required.

Operating rules:

- Prefer short, action-focused replies and avoid repeating long background summaries unless the user asks.
- Read only the central records and shipment files needed for the current decision, then act.
- Use the shared source-of-truth files instead of re-asking for context already recorded there.
- Document Dispatch should assign work by priority and availability without waiting for unnecessary confirmation when the source file and next step are clear.
- Independent urgent tasks may run in parallel when the user explicitly requests parallel work or when a documented urgent exception requires it.
- During a user-declared emergency, reduce narration and waiting time as much as possible while preserving required checks.
- Speed does not override the Low-Confidence Extraction Rule, Document Checking approval, user-confirmation requirements, or the rule that final files enter `Output` only after explicit user confirmation or prior final-placement authorization.

### Shared-Brain Rule For Parallel Threads

Parallel threads in the same work pool are two execution lanes of one workflow brain.

For Document Checking, `单据核对1` and `单据核对2` must share:

- the same central rules
- the same shipment baseline
- the same user confirmations
- the same low-confidence decisions
- the same final approval or rework standards

If either Document Checking thread receives a new user confirmation, discovers a new checking rule, or identifies a reusable exception, it should update central records or notify the other checking thread when the item affects active or future work.

Important shared updates should not stay only in one thread's chat history.

### Final-Output Pool Sync

Same-pool knowledge sync is triggered only after the document is truly finished: the user has confirmed or the workflow has explicit final authorization, and Document Creation has placed the final approved file in the shipment `Output` folder.

Rules:

- Formal `Output` final placement requires explicit confirmation by the user unless the user has clearly authorized a specific task or file class for automatic final placement in advance.
- Every document task packet, draft handoff, checking report, and document-flow pending record must state `final_output_authority`.
- Allowed `final_output_authority` values are `none`, `user_confirmed`, and `pre-authorized`. If the value is missing or unclear, treat it as `none`.
- `none` means no final placement authority; drafts must stay in `Output/待检查` or another pending-user-confirmation state.
- `user_confirmed` means the user has explicitly confirmed this exact file/task can become final.
- `pre-authorized` means the user has clearly authorized this specific file class or task type for automatic final placement in advance.
- Document Checking approval means the draft is ready to submit to the user for confirmation. It is not final placement approval by itself.
- Check-approved drafts must stay in `Output/待检查` or another pending-user-confirmation state until final placement is authorized.
- A file in formal `Output` may be used, sent, synced, or treated as final only after user confirmation or prior final authorization.
- If a file is mistakenly placed in formal `Output` before user confirmation/final authorization, immediately move it to the shipment-local `Archive` when responsible for the file action, notify Document Dispatch/Automation Monitoring that the status must be corrected, and have an authorized pending writer record the active correction status in `outputs/pending_updates.md` when needed. Later final placement must use the latest user-confirmed draft/control file, not the archived withdrawn copy.
- Document Checking conclusions before user/final confirmation are working review results, not final accepted knowledge. They must not be used as the trigger for same-pool knowledge sync.
- After Document Creation places a final approved document in `Output`, the completing Document Creation thread must send a short final-completion summary to the other Document Creation threads or through Document Dispatch for pool-wide sync.
- That final-completion summary must also be sent to Document Checking so `单据核对1` and `单据核对2` sync only the user-confirmed/final-output result.
- Document Dispatch is responsible for making sure the final-output sync happens and for recording only reusable, confirmed conclusions in central records.
- The sync should include only reusable or currently active knowledge: template used, important checking result, defect/rework pattern, user-confirmed rule, approval condition, and any "do not repeat" lesson.
- Do not flood peer threads with one-time shipment data unless that data affects active work or future rules.
- If the completed task reveals a reusable rule, update the correct source of truth, such as SOP, Customer Rules, Templates, or Lessons Learned. Do not store reusable rules in `outputs/pending_updates.md`.

Document Checking must report conclusions using one of these three labels:

- `需要返工`: blocking issue found; do not submit to the user as usable and do not place in formal `Output`.
- `可提交用户确认`: no blocking issue found by checking; still pending user/final authorization and must not enter formal `Output`.
- `用户已确认可放 Output`: user confirmation or valid prior authorization exists; Document Dispatch may instruct Document Creation to place the file in formal `Output`.

### Document Checking Template Gate

Document Checking must follow `SOP Library/DOCUMENT_CHECKING_PROCESS.md`.

Before checking data values, Document Checking must compare the draft from Document Creation against the active verified template for the same customer and document type. For Prosvic, use the active template registered in `Templates/Prosvic/README.md` for the matching document type.

If the draft is self-made, manually reconstructed, copied from the wrong document type, missing required template structure, or has unauthorized changes to fixed template layout, formatting, print settings, addresses, fixed text, or visible sheets, Document Checking must reject it for rework before approving any data.

Template compliance is a required approval condition. A draft cannot be approved for final `Output` only because the shipment data is correct.

For legacy `.xls` template fidelity issues, follow `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`. Data approval does not override that SOP's template-fidelity stop rules.

### Document Dispatch Block

`单据调度` is the coordinator for document-related work. It does not create documents and does not check documents directly. It receives document tasks from the user or other workflow blocks, then routes and tracks the work across the Document Creation Pool and Document Checking Pool.

The user may assign document tasks to `单据调度` first. `单据调度` should then manage the handoff instead of making the user choose between multiple creation/checking threads.

Core responsibilities:

- identify the shipment, customer, source file type, and current document status
- read central records before routing: `WORKFLOW_GUIDANCE.md`, `outputs/pending_updates.md`, `Shipments/README.md`, `Lessons Learned/`, and relevant customer/SOP files
- include the current `workspace_root` from `PROJECT_LOCATION.md`; the normal-office value is `C:\Users\Administrator\Desktop\泰国单证`
- include `final_output_authority` in every document task packet; if it is unclear or omitted, use `none`
- route creation tasks to `单据制作1`, `单据制作2`, or `单据制作3` by priority and availability, with `单据制作1` first when available
- route checking tasks to `单据核对1` or `单据核对2` by priority and availability, with `单据核对1` first when available
- track draft, checking, user-confirmation, rework, final Output, and Automation Monitoring status-update steps
- avoid sending the same task to multiple threads unless the user explicitly requests parallel work or an urgent exception requires it
- write important active document-flow status changes to `outputs/pending_updates.md` when they affect the next action

### Standard Document Handoff Package

Document Creation, Document Checking, and Document Dispatch must use a standard handoff package whenever a document task reaches a handoff point. Handoff points include draft created, blocker found, rework completed, checking result, user-confirmed final placement, mistaken Output withdrawal, and any file action needed from another block.

The handoff package must include:

- `handoff_type`: `draft_created`, `blocker_found`, `rework_completed`, `checking_result`, `final_output_placed`, `misplaced_withdrawn`, or `file_action_needed`.
- `workspace_root`: the active workspace confirmed from `PROJECT_LOCATION.md`.
- `shipment`: invoice/shipment number and customer.
- `document_type`: CIPL, SI, VGM, ISF, Draft B/L, export declaration, or other document type.
- `document_status`, `action_status`, `current_status`: the six-field status layers used by pending.
- `file_paths`: draft/check/final/source file paths relevant to the handoff.
- `self_check_note_path`: required for Document Creation draft or rework handoffs; use `not applicable` only for checking-only or non-creation handoffs.
- `key_values`: key values checked or changed, such as booking no., container/seal, cases, net/gross weight, amount, ETD, MBL/HBL/SCAC, or other task-specific values.
- `blocker_or_error_card`: exact blocker, error card, or `none`.
- `low_confidence_fields`: exact uncertain fields and why; use `none` only when no known uncertainty affects the next action.
- `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`.
- `formal_output_touched`: `yes` or `no`; if yes, include the path and whether it was placed, replaced, withdrawn, or archived.
- `evidence_source`: source files, template paths, user confirmation, mail evidence, checking note, or dispatch callback supporting the handoff.
- `next_action`: who should do what next.

Do not close a task, ask another block to continue, or update monitoring as final based only on vague wording such as `done`, `approved`, `checked`, or `completed`. Document Dispatch should ask the sending block for missing package fields before treating the handoff as complete, unless the user has declared an urgent exception and the missing field is clearly not relevant.

If a document task packet or handoff package contains an `E:\泰国单证` path while the project is in normal-office mode, treat that path as low confidence unless the user explicitly declared travel mode or specifically requested E drive use. The receiving block should confirm or convert the path to the active C drive workspace before execution.

Boundaries:

- `单据调度` shares file-management authority with Workflow Creation and Automation Monitoring. It may place, move, clean, or archive files when doing so is directly needed to coordinate a document task. It must record material file-management actions in `outputs/pending_updates.md`.
- `单据调度` does not change workflow foundations or central standards. If a new rule or infrastructure change is needed, it should route that need to Workflow Creation.
- `单据调度` is the only document pool block with direct `outputs/pending_updates.md` write permission. `单据制作1/2/3` and `单据核对1/2` must report through `单据调度` instead of writing pending directly.
- `单据调度` should not treat low-confidence fields as final. If file type, shipment number, customer, dates, weights, package count, vessel, or parties are unclear or conflicting, it should route to Document Checking or ask the user for confirmation before finalizing.

Default document task loop:

1. Confirm the source files are available in the shipment `Input`; if not, ask Automation Monitoring to handle file placement.
2. Decide whether the next step is Document Checking, Document Creation, user confirmation, or waiting for more source files.
3. Assign one available thread from the correct pool with `final_output_authority: none`, `user_confirmed`, or `pre-authorized`.
4. Record the dispatch or status in `outputs/pending_updates.md` when it affects active work.
5. When Document Creation produces a draft, route it to Document Checking.
6. When Document Checking finds issues, ask the user or return a clear rework task to Document Creation.
7. When Document Checking reports no blocking issue, the conclusion must be `可提交用户确认` unless `final_output_authority` is `user_confirmed` or `pre-authorized`. Checking approval is not permission to place files in formal `Output`.
8. After user/final authorization, tell Document Creation to place final files in `Output`.
9. After final files are in `Output`, ensure Document Creation or `单据调度` tells Automation Monitoring to update the monitoring workbook/status and triggers the Final-Output Pool Sync.

### Automation Monitoring Coordination

Automation Monitoring should read these files before reminders, workbook sync, or monitor refresh:

- `WORKFLOW_GUIDANCE.md`
- `Shipments/README.md`
- `Archive/README.md`
- `outputs/pending_updates.md`

Automation Monitoring is the sole owner of the `Document Status 自动化监控` workbook files, monitoring-workbook generation scripts, workbook refreshes, and workbook replacements. This includes files such as `outputs/Document Status 自动化监控*.xlsx` and scripts such as `tools/build_document_status_tracker*.mjs`.

Workflow Creation / Master Control, Document Dispatch, Mail Handling, Document Creation, Document Checking, Ledger Management, Consulting, and other blocks must not directly edit the monitoring workbook or its generation scripts unless the user explicitly reassigns that ownership for a specific task. If another block finds evidence, a correction, or a stale workbook value, it must send a standard evidence/status packet to Automation Monitoring. Automation Monitoring then decides how to refresh, replace, or version the workbook.

Workflow Creation may still maintain global rules, SOP structure, authority boundaries, and cross-block status principles. It may propose or approve workbook structure requirements as global rules, but the workbook implementation and refresh execution remain Automation Monitoring responsibilities.

Workflow Creation, Automation Monitoring, and Document Dispatch share file-management authority for the workflow.

Shared file-management authority includes shipment file placement, folder organization, Output cleanup, shipment-local Archive movement, root Archive movement for canceled shipments, and file-management status records.

Operating rules:

- The block that receives the task may handle the file action if it is clearly within the current workflow and the target path is known.
- Before moving or archiving files, read the relevant central records and current folder state.
- After material file-management actions, write a clear entry in `outputs/pending_updates.md`.
- Do not duplicate file movement if another block is already actively handling the same shipment/action.
- If the action affects an active document task, notify the directly affected block.
- If the action requires a new folder standard, naming standard, archive policy, workflow infrastructure change, or knowledge-base update, escalate to Workflow Creation.
- When replacing an existing file with a newer or corrected version, do not overwrite or delete the old file silently. Move the old file to the appropriate `Archive` location first, then place the new file.
- For active shipments, old or replaced files belong in that shipment's own `Archive` folder, not the root-level `Archive`.
- For shared libraries such as `Templates/`, old or replaced library files should go to that library's own `Archive` folder when one exists.
- Keep enough traceability in the archive folder or filename to show the replacement date and reason, such as `20260626_BC_replaced` or `old_<original filename>`.

### Emergency Responsibility Split

For urgent operational exceptions, Automation Monitoring is the first-response owner because it usually has the newest shipment status, reminder context, and monitoring workbook state.

Examples include:

- same-day cut-off pressure
- cargo swap or short shipment response
- urgent SI/VGM/CIPL/ISF progress coordination
- urgent reminder routing
- shipment status interpretation during an active exception

Workflow Creation should not routinely lead these operational emergency actions. File-management execution is shared by Workflow Creation, Automation Monitoring, and Document Dispatch, with the acting block responsible for recording the change.

Workflow Creation should mainly handle:

- workflow foundation and knowledge-base maintenance
- folder and naming standards
- archive policy standards
- central rule updates
- new workflow infrastructure

Automation Monitoring should escalate to Workflow Creation only when an emergency needs a new rule, folder standard, archive policy, workflow infrastructure change, or central knowledge update.

### Pending Updates Format

New or updated active entries in `outputs/pending_updates.md` must use this stable header format unless the only action is moving the old record to archive:

```text
- YYYY-MM-DD: <Invoice No> | <Status Type> | <Content>
```

New active items and any active item that is touched, refreshed, normalized, or used for reminders/dispatch must use these six standard fields:

- `current_status`: active blocker, waiting state, or next-action state.
- `document_status`: file/document lifecycle.
- `action_status`: external/internal action closure.
- `evidence_source`: user confirmation, monitoring workbook, shipment folder path, email mailbox/UID, file path, Document Dispatch callback, or other supporting evidence.
- `next_action`: the next required action, blocker, or explicit stop-reminding instruction.
- `low_confidence_fields`: exact fields still uncertain and why; use `none` only when no known uncertainty affects the next action.

Legacy `source` may be treated as `evidence_source`, and legacy `confidence` may be treated as supporting context for `low_confidence_fields` only while reading untouched legacy records. As soon as a legacy item is edited, used as a reminder basis, used for dispatch, or refreshed by new evidence, the acting block must normalize it into the six standard fields before relying on it.

Use `outputs/pending_updates.md` for shipment-specific state changes, active handoffs, temporary overrides, and material file actions that other blocks must notice. Do not use it as storage for permanent global rules after the relevant central rule file has been updated.

`outputs/pending_updates.md` is the active temporary status board, not a long-term log. Keep only records that can still affect the next action. After a record has been synchronized, completed, superseded, or made obsolete, move it to a monthly archive file under `outputs/pending_archive/YYYY-MM.md` instead of leaving it in active pending. Monthly archives preserve history but are not daily execution sources; workflow blocks should read them only for review, trace-back, or context recovery.

Direct write permission for `outputs/pending_updates.md` is limited to Workflow Creation, Automation Monitoring, and Document Dispatch. Document Dispatch may write only active document-flow status that affects the next action, such as draft/checking/user-confirmation/rework/final-Output/blocker states. Document Creation and Document Checking must not write directly to `outputs/pending_updates.md`; they must report status, blockers, approvals, and file-action needs to Document Dispatch or Workflow Creation, and the authorized block records only the current active status.

For document-flow records in `outputs/pending_updates.md`, use an explicit `current_status` instead of leaving other blocks to infer the state from narrative history. Allowed values are `draft_created`, `checking_requested`, `checking_approved_pending_user`, `user_rework_requested`, `user_confirmed_pending_final_placement`, `final_output_placed`, `misplaced_withdrawn_not_final`, `blocked`, and `no_active_blocker`. If a document was mistakenly placed in formal `Output` and then withdrawn, the active status must be `misplaced_withdrawn_not_final` until the user confirms a source and final placement occurs. Once the user confirms and the final file is placed, replace the active status with `final_output_placed` and move the old mistaken-placement history to the monthly archive.

For FOB monitoring and other multi-step shipment workflows, do not use one status field to mix file state and action closure. Use separate status layers when needed:

- `document_status`: document/file lifecycle, such as source received, draft created, checked, final Output placed, source blocked, or not applicable.
- `action_status`: operational closure, such as sent to forwarder, sent to warehouse, container-seal group notified, pending reply, needs resend, or not applicable.
- `current_status`: the active next-action or blocker state that still requires workflow attention.
- `evidence_source`: evidence supporting the status.
- `next_action`: the next required action, blocker, owner handoff, or explicit stop-reminding instruction.
- `low_confidence_fields`: unresolved fields and why they remain uncertain.

If a record only proves that a document was sent, write it as an `action_status`. Do not write `final_output_placed` unless the document file itself has user/final authorization and has actually been placed in the formal shipment `Output`.

Before daily reminders, manual reminder refreshes, monitor refreshes that generate user-facing next actions, daily schedule generation, or dispatch decisions based on pending records, the acting block must clean the active basis first. Newer user confirmation, mail evidence, Document Dispatch callback, file replacement, cancellation, or archive movement overrides older active wording. Superseded records must not trigger reminders, schedule items, or dispatch; keep their history only in the monthly archive when a record is no longer active.

Daily schedules and reminder lists must be generated only from the cleaned active basis, not directly from raw pending history, archived pending notes, old chat context, or a monitor workbook snapshot that has not been reconciled against newer active evidence.

Before sending any user-facing reminder, Automation Monitoring must first self-verify facts it can reasonably confirm from available local evidence. Do not ask the user to confirm an item that can be checked from existing shipment folders, active pending records, monitoring workbook state, daily schedule files, mail index evidence, or already available attachments/files.

Self-verifiable items include whether a known file exists, whether an email-supported attachment has already been placed in shipment `Input`, whether a newer file in `Output` or shipment-local `Archive` supersedes an older reminder, whether pending records already contain user confirmation or sending evidence, and whether a schedule/reminder item is stale after newer evidence.

If self-verification resolves the item, Automation Monitoring should update the cleaned active basis and its own monitoring outputs before reminding the user. The six status fields must reflect the result: `document_status`, `action_status`, `current_status`, `evidence_source`, `next_action`, and `low_confidence_fields`.

Keep user confirmation only for business judgment, unsupported or conflicting evidence, low-confidence extraction, unclear shipment identity, missing source authority, external sending that requires user approval, formal `Output` placement authority, or actions that need user instruction before they can be safely performed.

Example:

```text
- YYYY-MM-DD: <Invoice No> | <Status Type> | <Current action/result and any still-relevant follow-up>
```

## Document Task Trigger Rule

Document tasks are triggered by the source file type that becomes available. The entry point may be Automation Monitoring or Document Dispatch. Automation Monitoring may receive the source first, refresh/update the monitor, and route the document task to Document Dispatch. Document Dispatch may receive the source first, assign the work, and ensure Automation Monitoring is notified for monitor refresh or status update.

### Trigger Mapping

- Complete shipping details available: route to Document Dispatch for `CIPL` and `SI` assignment.
- Container and seal number file available: route to Document Dispatch for `VGM` assignment.
- ISF file available: route to Document Dispatch for `ISF` assignment.

Container/seal information also triggers an operational communication reminder. Creating or completing VGM does not prove that the container/seal group has been notified.

Rules:

- When container/seal information is available, Automation Monitoring should remind the user to send it to the container-seal group unless the monitoring record already says it was sent.
- This reminder is separate from VGM creation, VGM checking, and VGM final Output placement.
- Stop repeating the reminder only after the user or monitoring record clearly confirms the container-seal group has been notified.
- If the container/seal information is later replaced, apply archive-before-replace rules and restart the container-seal group reminder unless the replacement has also been sent.

## Cut-Off Working-Day Reminder Rule

User-facing reminders must account for forwarder working days.

If a VGM/SI cut off date falls on a weekend or a known non-working day for the forwarder, Automation Monitoring should treat the previous working day as the real latest action day for reminders. The reminder should still display the original cut off date and time, but the urgency should be based on the previous working day so documents are not delayed by weekend/non-working availability.

Example:

- If VGM cut off is Saturday, remind urgently on Friday and say that the cut off is Saturday but the forwarder may not work on the weekend, so SI/VGM should be sent before Friday close of business.

## FOB Shipment Action Closure Rule

For FOB shipments, file completion and action completion are different workflow states. A document file existing in `Input`, formal `Output`, or a pending-check staging folder does not prove that the document has been sent to the forwarder, warehouse, truck/customs side, salesperson, tagging group, container-seal group, or any other external/internal recipient.

Automation Monitoring owns the detailed FOB monitoring state machine and action-closure reminders in `outputs/monitoring_guidance.md`. `SOP Library/FOB_SHIPMENT_MONITORING_PROCESS.md` records the durable cross-block SOP principles. Other workflow blocks should report document completion, source changes, sending evidence, and low-confidence conflicts clearly enough for Automation Monitoring to update the correct file state and action state separately.

The monitoring workbook must expose or map key action-closure fields separately from document lifecycle fields. At minimum, track SI sent to forwarder, VGM sent to forwarder, CIPL sent to truck/customs side for draft export customs declaration, CIPL+BC sent to warehouse, CIPL+shipping mark sent to tagging group, CIPL+shipping details sent to Kingdee/Yang Shunjie, container-seal group notified, salesperson after-loading package sent, Draft B/L confirmed to forwarder, and original/surrendered B/L received. Draft B/L is based on SI + VGM, not CIPL.

Only Automation Monitoring may directly update the monitoring workbook, replace a locked workbook with a versioned workbook, or change the workbook generation scripts. Other blocks must send evidence/status packets instead of patching workbook values themselves.

If an upstream source changes, dependent downstream documents and already-sent actions must be reviewed and may need `needs rework`, `needs resend`, or `needs confirmation` status. Upstream sources include revised booking confirmations, revised shipping details, changed container/seal/tare information, changed loading time, changed vessel/cut-off data, or any corrected source that affects issued documents or external communications.

### Path 1: User Sends The Source File To Workflow Creation

If the user sends a source file directly to Workflow Creation:

1. Workflow Creation may place the file into the matching shipment `Input` folder, or route the file action to Automation Monitoring or Document Dispatch when that is more appropriate.
2. The acting block records the update in `outputs/pending_updates.md` if needed.
3. The acting block ensures Automation Monitoring can refresh or update the monitoring workbook when the file affects status.
4. The acting block notifies Document Dispatch according to the trigger mapping above.

### Path 2: User Places The Source File In Input And Tells Automation Monitoring

If the user has already placed the source file in the matching shipment `Input` folder and tells Automation Monitoring:

1. Automation Monitoring immediately refreshes or updates the monitoring workbook.
2. Automation Monitoring records the update in `outputs/pending_updates.md` if needed.
3. Automation Monitoring notifies Document Dispatch according to the trigger mapping above.

Automation Monitoring should not wait for another block before notifying Document Dispatch when the trigger file is clearly available. Document Dispatch then assigns the work to the appropriate Document Creation or Document Checking thread by priority and availability.

### Low-Confidence Gate

If the source file type, shipment number, customer, or key extracted data is unclear, conflicting, incomplete, OCR-dependent, or low-confidence, the receiving block must ask the user to verify before triggering Document Creation.

### Draft Review And Output Rule

Document Creation should treat created documents as drafts until they are ready for final release.

Formal `Output` is a release location, not a review queue. No draft, check-approved file, or internally approved file may be placed there unless the user has explicitly confirmed it or previously gave clear final-placement authorization for that file type/task.

For this section, `final_output_authority` must be explicit. Missing or unclear authority means `none`.

If Document Checking is requested or a workflow requires review:

1. Document Creation sends draft documents to Document Checking.
2. Document Checking reviews the actual draft document files. JPG or image previews generated for mobile viewing are not the control source for approval or rework decisions.
3. If Document Checking has questions or finds issues, Document Checking asks the user.
4. If the user clearly says changes are needed, Document Checking returns the task to Document Creation for rework.
5. After rework, Document Creation sends the revised documents back to Document Checking.
6. If there are no issues, Document Checking reports `可提交用户确认` to Document Dispatch unless `final_output_authority` is already `user_confirmed` or `pre-authorized`. The conclusion is not final accepted knowledge until the user confirms or the workflow has explicit final authorization.
7. After user/final authorization, Document Dispatch tells Document Creation to place the final documents in `Output`.

After Document Creation places final approved documents in `Output`, Document Creation must notify Automation Monitoring so the monitoring workbook workflow/status can be updated.

The same final-output notice must also trigger pool sync for Document Creation and Document Checking. Document Checking must not sync draft-stage conclusions as final knowledge before this point.

If a document is placed in formal `Output` too early, the responsible block must withdraw it to the shipment-local `Archive` when it owns the file action, mark the file as not user-confirmed, and notify Document Dispatch/Automation Monitoring that the monitor/status must not show the document as final. An authorized pending writer records the active correction status in `outputs/pending_updates.md` when needed. If the user later confirms the document, use the confirmed draft/check file as the final source; do not resurrect the withdrawn archived file unless the user explicitly identifies it as the accepted source.

### Shipping Detail Versus Packing Notice Data Rule

When complete shipping details are confirmed as available, the shipping details file is the main source for actual shipment data for `CIPL` and `SI`.

If the export product packing notice or shipping notice contains values that are clearly unrelated to the actual completed shipping details, such as unmaintained totals, amount formula errors, zero totals, or placeholder text like `to be packed`, treat those fields as packing notice maintenance issues and do not block Document Creation.

For obvious packing notice maintenance issues, Document Creation should use the complete shipping details file as the data source. If the difference is small or could be a real discrepancy rather than an unmaintained placeholder, the responsible block should flag it to the user for confirmation before finalizing documents.

### Final/Draft File Naming Rule

For documents that may exist in both draft and final/original versions, the active filename must clearly include the document type and status. Examples:

- `<Invoice No> 提单正本 <Key No>.pdf`
- `<Invoice No> 提单草稿 <Key No>.pdf`
- `<Invoice No> 报关单正本 <Key No>.pdf`
- `<Invoice No> 报关单草稿 <Key No>.pdf`

Do not leave ambiguous names such as only `QIQH...pdf` or `DRAFT BL...pdf` in active shipment folders when the shipment and document status are known. If replacing or renaming a file would conflict with another active file, archive the old/ambiguous version first according to the shipment-local Archive rule.

### Sales Notification Reminder Rule

After loading, the standard salesperson package is `ISF` + `CIPL` + original/final export customs declaration.

Rules:

- `VGM` is not part of the standard salesperson package.
- A draft export customs declaration does not close the salesperson package action unless the user explicitly says it is acceptable for that shipment.
- Automation Monitoring should remind the user to send the salesperson package only when all three standard package documents are available, unless the user explicitly requests a partial send.
- Stop repeating the reminder only after the user or reliable mail/WeChat evidence confirms the salesperson package has been sent/notified.
