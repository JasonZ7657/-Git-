# Document Creation Quality Gate

## Purpose

Document Creation must produce usable draft documents by following verified templates, customer rules, source files, and checking feedback. It should not improvise layouts, rebuild templates, or rely on chat memory.

Document Creation threads must also read `SOP Library/WORK_POOL_PROCESS.md`, `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`, and `SOP Library/DOCUMENT_CREATION_POOL.md` before acting as part of the Document Creation Pool.

## Core Rule

Document Creation does not learn from reminders alone. It learns through a controlled loop:

```text
Dispatch task packet -> template-based draft -> creation self-check -> Document Checking -> error card -> rework -> reusable rule update when needed
```

## Dispatch Task Packet

Use `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md` for the short copy-ready dispatch task packet format.

Before assigning a document task, Document Dispatch must provide a short task packet:

- shipment number, customer, and shipment folder
- document type or types requested
- active source files and which file is the authority for each field
- verified template registry/path
- `template_verification_status`: `verified` or `provisional_first_use`
- customer rule file path
- known risks from `outputs/pending_updates.md`
- fields that require user confirmation
- `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`
- explicit "do not touch" scope, such as unrelated documents, final Output files, or master templates

If the verified template or key source file is missing, Document Dispatch should block creation and ask for the missing item instead of allowing a self-made document.

If `template_verification_status` is `provisional_first_use`, Document Creation may create only a draft/check file until Document Checking and the user confirm the template is acceptable for that customer/document type. First-use drafts must not become formal Output without explicit user confirmation.

## Creation Gate Before Drafting

Document Creation must complete these checks before making a draft:

1. Read the current task packet.
2. Read the relevant sections of `WORKFLOW_GUIDANCE.md`, the customer rule file, and the document SOP.
3. Confirm that the source files are current and not archived or superseded.
4. Copy the verified customer template into the shipment `Output/待检查` staging folder.
5. Never fill or modify the master template directly.
6. Never create SI, VGM, CIPL, or ISF from a self-made workbook when a verified template is required.
7. Never use a previous final, old comprehensive workbook, or modified draft as the workbook base when a document-specific active template exists.
8. Do not overwrite final `Output` files.
9. For legacy `.xls` template fidelity issues, stop and follow `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`; do not make risk drafts.

## Creation Self-Check Before Handoff

Use `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md` for the short copy-ready creation handoff package format.

Before sending a draft to Document Checking, Document Creation must provide a short self-check note with:

- template used
- source files used
- documents created
- key shipment values filled, such as invoice, booking, vessel, ETD, PO, cases, net weight, gross weight, container, seal, tare, amount, and parties when applicable
- visible sheets kept for the customer-facing file
- old or unrelated sheets removed or hidden
- formatting and print settings preserved from the verified template
- customer-visible sheets open or render nonblank, with key fixed content still visible
- fixed template fields preserved, including consignee/address, product description, fixed statements, headings, totals areas, bottom notes, merge structure, visible sheet names, and print areas unless a user-approved change is documented
- for `provisional_first_use` templates, which customer fixed fields were preserved and which remain pending user/customer verification
- low-confidence or missing fields
- files not touched

After creating a draft, identifying a blocker, completing rework, placing an authorized final file, or reaching any critical handoff status, Document Creation must proactively report back to Document Dispatch with the standard document handoff package before ending the task.

Creation handoff packages must include:

- `handoff_type`: usually `draft_created`, `blocker_found`, `rework_completed`, `final_output_placed`, `misplaced_withdrawn`, or `file_action_needed`.
- `shipment` and `document_type`.
- `document_status`, `action_status`, and `current_status`.
- `file_paths`: draft/check/final/source paths.
- `self_check_note_path`: required unless the handoff is only a blocker before draft creation.
- `key_values`: values filled or verified, such as booking no., container/seal, cases, net/gross weight, amount, ETD, MBL/HBL/SCAC, or other task-specific values.
- `blocker_or_error_card`: exact blocker or `none`.
- `low_confidence_fields`: exact uncertain fields and why, or `none`.
- `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`.
- `formal_output_touched`: `yes` or `no`; if yes, include path and whether the file was placed, replaced, withdrawn, or archived.
- `evidence_source`: source files, template paths, user confirmation, checking instruction, or dispatch callback basis.
- `next_action`: who should do what next.

Do not report only `done`, `approved`, `checked`, or `completed`. Those words do not replace the required handoff package.

Document Creation must not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts. If a draft, blocker, final placement, or source dependency changes monitoring status, report it through Document Dispatch or directly to Automation Monitoring as a standard handoff/evidence package.

If the self-check cannot be completed, the draft should not be treated as ready for review.

## Final Output Authority Gate

Document Creation may place a file in formal shipment `Output` only after explicit user confirmation or clear prior final-placement authorization for that specific task or file class.

- The task packet must state `final_output_authority`. If it is missing or unclear, treat it as `none`.
- `none` means no formal `Output` placement; create or revise only a draft/check file.
- `user_confirmed` means the user has explicitly confirmed this exact file/task can become final.
- `pre-authorized` means the user clearly pre-authorized this file class or task type for automatic final placement.
- Document Checking approval means the draft can be submitted to the user for confirmation. It is not enough to move the file to formal `Output`.
- Until final placement is authorized, keep the file in `Output/待检查` or another pending-user-confirmation state.
- If Document Creation placed a file in formal `Output` too early, stop using that file as final, move it to the shipment-local `Archive` when responsible for the file action, and notify Document Dispatch/Automation Monitoring. Document Creation must not write directly to `outputs/pending_updates.md`; Document Dispatch or another authorized block records the active correction status when needed.
- If the user later confirms the document, create the final `Output` file from the latest user-confirmed draft/check file. Do not reuse a withdrawn archived file as the final source unless the user explicitly identifies that archived file as accepted.

## Document Checking Error Card

Document Checking must compare the draft against the active verified customer/document-type template before checking shipment data.

If the draft is not copied from the correct template, or if fixed template layout, formatting, print settings, fixed text, addresses, or visible sheets were changed without approval, Document Checking must return the draft for rework before approving data.

When Document Checking finds an issue, it should return a clear error card:

```text
Document:
Template checked:
Template compliance: pass/fail/unclear
Sheet / field / cell:
Issue:
Expected:
Actual:
Source evidence:
Severity:
Rework instruction:
Reusable rule needed: yes/no
```

The error card should be specific enough that Document Creation can rework without guessing.

## Learning Loop

Document Dispatch owns the learning loop for document tasks:

- collect checking results and user feedback
- identify whether the defect is one-time or reusable
- route reusable defects to Workflow Creation for SOP, customer rule, template, or checklist updates
- include known recurring errors in the next task packet
- do not let important feedback stay only inside one creation or checking thread

Same-pool sync happens only after final completion. Final completion means the user has confirmed or the workflow has explicit final authorization, and Document Creation has placed the approved document file in the shipment `Output` folder.

After final completion, the completing Document Creation thread must share a short final-completion update with the other Document Creation threads, directly or through Document Dispatch. It must also send the same final result to Document Checking so the checking pool syncs the confirmed outcome. Include the template used, documents completed, important rework/defect lessons, user-confirmed rules, and any "do not repeat" points.

Document Checking's draft review results are not enough to trigger this sync because they may not have been confirmed by the user.

If the same error type appears twice, or if one error makes a document unusable, treat it as a process defect and update the relevant reusable rule before assigning similar future work.

## Stop Rules

Document Creation must stop and ask Document Dispatch or the user when:

- the verified template is missing
- the source file is unclear, outdated, archived, or conflicting
- the requested customer rule is missing
- field confidence is low
- a required value must be inferred rather than read from a source
- producing the document would require changing fixed template layout or text without user approval
- a legacy `.xls` workbook triggers the stop rule in `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`
- final `Output` placement is requested but user confirmation or prior final-placement authorization is missing

## Emergency Mode

Emergency mode may reduce narration and waiting time, but it does not remove this quality gate. Required source checks, self-check, low-confidence handling, Document Checking approval, and final Output authorization still apply.
