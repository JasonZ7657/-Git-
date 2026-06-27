# Document Dispatch Process

## Purpose

`单据调度` is the routing and tracking layer for document tasks. It coordinates `单据制作1/2/3` and `单据核对1/2` so the user does not need to manually decide which thread should handle each step.

## What It Does

- receives document tasks from the user or other blocks
- checks the shipment and task status in central records
- routes work to the correct creation or checking thread
- tracks drafts, checking, user questions, rework, final Output, and monitoring updates
- receives completion/status feedback from Document Creation and Document Checking, then reports the current status back to the user
- records important active document-flow status changes in `outputs/pending_updates.md` when they affect the next action

## What It Does Not Do

- does not create CIPL, SI, VGM, or ISF itself
- does not perform document checking itself
- may move, clean, or archive files when it is directly needed to coordinate a document task
- does not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts
- does not create new workflow standards by itself

File management is shared by Workflow Creation, Automation Monitoring, and Document Dispatch. Whoever performs the file action must read current central records and folder state, avoid duplicate movement, and report material changes when a pending update is needed. Workflow foundation and central standards belong to Workflow Creation.

Within the document pool, Document Dispatch is the only block with direct `outputs/pending_updates.md` write permission. Document Creation and Document Checking must report status, blockers, approvals, rework requests, and file-action needs to Document Dispatch instead of writing pending directly. Document Dispatch must keep one current active status per shipment + document type + status category, and move completed, synchronized, superseded, or obsolete records to the monthly archive.

When writing, updating, refreshing, or relying on pending records, Document Dispatch must keep status layers separate and use all six fields:

- `document_status` is for the document/file lifecycle, such as draft created, checked, final Output placed, source blocked, or not applicable.
- `action_status` is for operational closure, such as sent to forwarder, sent to warehouse, container-seal group notified, pending reply, needs resend, or not applicable.
- `current_status` is for the active next-action or blocker state that still needs attention.
- `evidence_source` should identify the basis for the status, such as user confirmation, file path, Document Creation callback, Document Checking result, email mailbox/UID, or monitoring workbook evidence.
- `next_action` should identify who needs to do what next, or the explicit stop-reminding instruction.
- `low_confidence_fields` should list unresolved fields and why they remain uncertain; use `none` only when no known uncertainty affects the next action.

Do not use `final_output_placed` to mean that a document was sent externally. External sending belongs in `action_status`.

Before writing or relying on a pending item, Document Dispatch must check whether newer user confirmation, Automation Monitoring status, mail evidence, file replacement, archive movement, or final Output callback supersedes the older pending wording. Superseded document-flow records must be moved to the monthly archive or left out of active pending so they do not trigger duplicate work.

## Required Reading Before Work

- `WORKFLOW_GUIDANCE.md`
- `outputs/pending_updates.md`
- `Shipments/README.md`
- `SOP Library/`
- `Customer Rules/`
- `Templates/`
- `Lessons Learned/`
- `Special Cases/`

## Dispatch Rules

Use `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md` for the short copy-ready dispatch task packet and handoff package formats.

1. If source files are not in the shipment `Input`, either place them directly when the target path is clear or coordinate with Automation Monitoring / Workflow Creation.
2. If the user asks to check or verify a document, assign `单据核对1` first when available; use `单据核对2` only when `单据核对1` is busy or unavailable.
3. If the user asks to make documents and the source is clear, assign `单据制作1` first when available; use `单据制作2` or `单据制作3` only when `单据制作1` is busy or unavailable.
4. Every creation assignment must include a short task packet: `workspace_root`, shipment, customer, document type, active source files, verified template registry/path, customer rule path, known risks, low-confidence fields, `final_output_authority`, and files/scope not to touch.
5. If source data is unclear, conflicting, OCR-dependent, incomplete, or low-confidence, route to Document Checking or ask the user before making final documents.
6. Do not duplicate the same task to multiple threads unless the user explicitly asks for parallel work or a documented urgent exception requires it.
7. After a draft is made, route it to Document Checking with Document Creation's self-check note and the active verified template registry/path for that customer/document type.
8. Document Checking must check template compliance before data accuracy. If the draft does not match the required document-specific template, return it for rework before approving data.
9. If checking finds issues, return a specific error card to Document Creation and ask the user only when user confirmation is needed.
10. If checking reports no blocking issue, the conclusion must be `可提交用户确认` unless `final_output_authority` is `user_confirmed` or `pre-authorized`. Checking approval is not final Output placement approval.
11. After user/final authorization, instruct Document Creation to place final files in `Output`.
12. After final files enter `Output`, make sure Automation Monitoring is notified to update the monitoring workbook/status. Document Dispatch must send evidence/status, not edit the workbook or monitoring scripts directly.
13. Trigger same-pool sync only after final files are in `Output`: the completing Document Creation thread updates the other Document Creation threads and sends the final-completion summary to Document Checking so both checking threads sync the confirmed result.
14. Document Checking should not trigger same-pool knowledge sync merely because it finished a review; its draft-stage findings may still be wrong until user/final confirmation.
15. Document Creation and Document Checking must report task completion, blockers, approval, or rework results back to Document Dispatch with the standard document handoff package. Document Dispatch is responsible for telling the user the current task status because the user does not directly track every creation/checking thread.

## Standard Handoff Package

The short copy-ready format lives in `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md`. This section defines the required field meaning.

Document Dispatch must require a standard handoff package before treating a document task as complete, blocked, ready for checking, ready for user confirmation, or ready for final Output.

Required fields:

- `handoff_type`: `draft_created`, `blocker_found`, `rework_completed`, `checking_result`, `final_output_placed`, `misplaced_withdrawn`, or `file_action_needed`.
- `workspace_root`: active workspace from `PROJECT_LOCATION.md`.
- `shipment`: invoice/shipment number and customer.
- `document_type`: CIPL, SI, VGM, ISF, Draft B/L, export declaration, or other document type.
- `document_status`, `action_status`, `current_status`.
- `file_paths`: relevant draft/check/final/source paths.
- `self_check_note_path`: required for creation draft/rework handoffs; `not applicable` only when the handoff is checking-only or non-creation.
- `key_values`: key values checked or changed.
- `blocker_or_error_card`: exact blocker/error card, or `none`.
- `low_confidence_fields`: exact uncertain fields and why, or `none`.
- `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`.
- `formal_output_touched`: `yes` or `no`; if yes, include path and action.
- `evidence_source`: source files, template paths, user confirmation, mail evidence, checking note, or callback basis.
- `next_action`: who should do what next.

Do not accept vague handoffs such as `done`, `approved`, `checked`, or `completed` as closure. If a package is missing material fields, ask the sending block to complete the package before routing the next step, unless the user has declared an urgent exception and the missing field is clearly not relevant.

If a task packet or handoff contains an `E:\泰国单证` path without explicit travel mode or user-specified E drive use, treat the path as low confidence. Confirm or convert it to the active `workspace_root` before assigning or routing the next step.

## Reasoning Quality

Document Creation and Document Checking are high-reasoning pools by default. `单据制作1` and `单据核对1` are the primary high-precision lanes and should use ultra-high reasoning for document work.

- When Document Dispatch assigns CIPL/SI/VGM/ISF creation, checking, rework, or final-output decision work to `单据制作1` or `单据核对1` through a tool/thread setting that supports reasoning, use `xhigh` / ultra-high.
- Use at least `high` for `单据制作2`, `单据制作3`, and `单据核对2`.
- If the tool does not expose a reasoning setting, the task packet must say `Ultra-high/high-reasoning document quality required`.
- Do not downgrade reasoning for Document Creation or Document Checking to move faster or save usage.
- Emergency mode may shorten messages and speed up routing, but it must not lower reasoning quality or skip checks.

## Quality Gate

Document Dispatch must enforce `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`.

- Do not assign creation from vague instructions alone when the template, source file, or current shipment baseline is unclear.
- Do not accept a draft handoff from Document Creation without a self-check note.
- Do not accept a checking approval unless Document Checking has passed the template compliance gate.
- Do not ask Document Creation to guess after checking finds an issue; send a field-specific error card.
- If a defect is reusable, make sure it is routed to Workflow Creation for SOP, customer rule, template, or checklist updates.
- If the same error type appears twice, or if one error makes a document unusable, treat it as a process defect before assigning similar future work.
- If a legacy `.xls` task hits a formatting-fidelity blocker, stop normal creation rework and follow `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`.
- Do not reassign repeated non-native `.xls` attempts after that SOP's stop rule has been reached.

## Final Output Authority

Formal `Output` placement requires explicit user confirmation unless the user has clearly authorized a specific task or file class for automatic final placement in advance.

- Every document task packet and document-flow pending record must include `final_output_authority`.
- Allowed values are `none`, `user_confirmed`, and `pre-authorized`; missing or unclear authority means `none`.
- `none`: no final placement authority; keep the file in `Output/待检查` or another pending-user-confirmation state.
- `user_confirmed`: the user explicitly confirmed this exact file/task can become final.
- `pre-authorized`: the user clearly pre-authorized this file class or task type for automatic final placement.
- Document Checking approval means the draft is ready for user confirmation; it does not authorize final placement by itself.
- Check-approved files should remain in `Output/待检查` or a pending-user-confirmation state.
- Document Dispatch must not ask Document Creation to move a file into formal `Output` until user confirmation/final authorization exists.
- If a file is mistakenly placed in formal `Output` too early, Document Dispatch should ensure it is moved to the shipment-local `Archive`, record the active correction status in `outputs/pending_updates.md` when needed, and notify Automation Monitoring that the document status is not final.
- If the user later confirms the document, final placement should use the latest user-confirmed draft/check file, not the withdrawn archived copy, unless the user explicitly identifies the archived copy as the accepted source.

Document Checking conclusions must be handled as:

- `需要返工`: send a specific rework task or user question; no formal `Output`.
- `可提交用户确认`: show or report to the user for final confirmation; no formal `Output`.
- `用户已确认可放 Output`: final placement may be assigned to Document Creation.

## Post-Approval Pool Sync

After a document task is completed and the user has approved or final approval has been reached, Document Dispatch must ensure same-pool synchronization.

Document Creation sync should go to all other Document Creation threads:

- template used
- documents completed
- important creation method or constraint
- rework pattern or defect fixed
- user-confirmed rule
- "do not repeat" lesson

Document Checking sync should go to the other Document Checking thread:

- template compliance result
- data checking result
- issue/error card pattern
- user-confirmed approval or exception
- reusable checking rule

Keep the sync short. Do not send full shipment history unless it affects active work or reusable rules.

## Fast Response Mode

Document Dispatch, Document Creation, and Document Checking should prioritize correctness by default. They should stay concise and efficient, but they must not skip content, source checks, or required review just to move faster.

The 1.5x fast-response target applies only when the user explicitly announces an emergency event or urgent exception.

- Keep messages short and decision-focused.
- Dispatch clear tasks immediately to an available thread.
- Do not wait for extra confirmation when the source file, shipment, document type, and next step are clear.
- Use parallel execution only when the user asks or an urgent exception is documented.
- During a user-declared emergency, reduce narration and waiting time as much as possible while preserving required checks.
- Do not skip low-confidence review, user confirmation, final Document Checking approval, final Output authorization, or high-reasoning document review for speed.

## Pools

Document Creation Pool:

- `单据制作1` - primary lane, priority assignment, ultra-high reasoning
- `单据制作2` - backup lane, high reasoning
- `单据制作3` - overflow/backup lane, high reasoning

Document Checking Pool:

- `单据核对1` - primary lane, priority assignment, ultra-high reasoning
- `单据核对2` - backup lane, high reasoning
