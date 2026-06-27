# Document Checking Process

## Purpose

Document Checking is the independent quality gate for document drafts. It checks both template compliance and shipment data accuracy before any draft can become a final `Output` file.

Document Checking threads must also read `SOP Library/WORK_POOL_PROCESS.md`, `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`, and `SOP Library/DOCUMENT_CHECKING_POOL.md` before acting as part of the Document Checking Pool.

## Required First Gate: Template Compliance

Before checking shipment data, Document Checking must compare the draft sent by Document Creation against the active verified template for the same customer and document type.

For Prosvic, read `Templates/Prosvic/README.md` and use the active template registered there for the matching document type.

For Amcor, read `Templates/Amcor/README.md` and `Customer Rules/Amcor.md`. If the template is still marked `provisional_first_use`, Document Checking must verify customer suitability as part of the template gate before data approval.

Document Checking must verify:

- the draft uses the correct document-specific template type
- the master template was copied into the shipment staging/check folder before filling
- the draft is not a self-made workbook or manually reconstructed workbook
- fixed template text, addresses, layout, fonts, borders, merged cells, print areas, page setup, and protected formatting were not changed unless the user explicitly approved the change
- customer-facing visible sheets match the requested document type and do not expose unrelated old shipment data
- hidden/helper sheets do not create customer-facing risk
- for provisional first-use templates, consignee/address, product description, fixed wording, visible layout, and customer-specific commercial basis are acceptable for that customer or clearly flagged for user confirmation

For Prosvic VGM, the template gate must verify that the workbook was rebuilt from the registered active VGM template, not from a previous final or old comprehensive workbook.

For legacy `.xls` templates, use `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md` as the formatting-fidelity authority. Return a blocker through Document Dispatch when that SOP's stop rule applies.

If the template source or template compliance cannot be verified, Document Checking must return the draft for rework before checking the shipment data.

If a provisional first-use template appears usable but customer suitability has not been confirmed by the user, the correct conclusion is `可提交用户确认`, not final approval.

## Data Checking Gate

After the template compliance gate passes, check the shipment data against the current source of truth:

- central records, especially `outputs/pending_updates.md`
- shipment `Input` files
- current booking confirmation
- complete shipping details
- container and seal file
- ISF source file when checking ISF
- customer rules and document-specific SOPs

Low-confidence, conflicting, missing, or unsupported values must be surfaced for user confirmation.

## Error Card

When returning a draft for rework, use a field-specific error card:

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

## Approval Rule

Document Checking may approve a draft only when:

- template compliance passes
- required shipment data checks pass
- low-confidence or conflicting fields have been resolved or clearly marked for user confirmation
- the approval conclusion is reported back to Document Dispatch

Document Checking approval means "ready for user confirmation." It does not authorize Document Creation to place the file in formal `Output` unless the user has already given explicit final-placement authorization for that task or file class.

Document Checking should not tell Document Creation to place final files in `Output` if the draft fails the template compliance gate or if user confirmation/final placement authorization is missing.

Document Checking conclusions must use one of these three labels:

- `需要返工`: a blocking issue exists; return a specific error card or user question, and do not submit as usable.
- `可提交用户确认`: template/data checks found no blocking issue, but user/final authorization is still missing.
- `用户已确认可放 Output`: the task packet already has `final_output_authority: user_confirmed` or `final_output_authority: pre-authorized`, or the user has explicitly confirmed this exact file/task after review.

## Status Reporting Rule

Use `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md` for the short copy-ready checking handoff package format.

Document Checking must not write directly to `outputs/pending_updates.md`. When reporting a result to Document Dispatch, use the same status layers that pending uses:

- `current_status`: `needs_rework`, `checking_approved_pending_user`, `user_confirmed_pending_final_placement`, `blocked`, or another active next-action state.
- `document_status`: what the draft/file lifecycle currently proves, such as draft checked, template failed, data blocked, or ready for user confirmation.
- `action_status`: external/internal action closure if relevant, such as not sent, sent to forwarder, or not applicable.
- `evidence_source`: draft path, active template path, source file path, checking note, or user confirmation.
- `next_action`: what Document Dispatch, Document Creation, Automation Monitoring, or the user should do next.
- `low_confidence_fields`: exact unresolved fields and why they require user/source confirmation.

Do not use vague conclusions such as `approved`, `passed`, or `done` without the three-label conclusion and layered status. Checking approval means `可提交用户确认` / `checking_approved_pending_user` unless the task packet already contains explicit final-output authorization.

Document Checking must not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts. If checking finds a status correction, misplaced Output issue, stale action state, or low-confidence monitoring conflict, report it to Document Dispatch or Automation Monitoring as a standard handoff/evidence package.

Checking reports must use the standard document handoff package:

- `handoff_type`: normally `checking_result`, or `file_action_needed` if the check requires a file move/archive action.
- `shipment` and `document_type`.
- `document_status`, `action_status`, and `current_status`.
- `file_paths`: checked draft path, active template path, and source paths used.
- `self_check_note_path`: creation self-check note reviewed, or `missing` if absent.
- `key_values`: key values checked, mismatched, or accepted.
- `blocker_or_error_card`: exact error card or `none`.
- `low_confidence_fields`: exact unresolved fields and why, or `none`.
- `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`.
- `formal_output_touched`: usually `no`; if a misplaced Output issue is found, state the affected path and required withdrawal.
- `evidence_source`: draft path, template path, source files, checking note, or user confirmation.
- `next_action`: rework by Document Creation, user confirmation, final placement by Document Creation, Automation Monitoring correction, or other next step.

## Final-Output Sync Rule

Document Checking's review conclusion is a draft-stage quality result until the user confirms or the workflow has explicit final authorization. It may still be corrected by the user, so it must not trigger same-pool knowledge sync by itself.

After Document Creation places the final approved document in `Output`, Document Creation or Document Dispatch sends a final-completion notice to Document Checking. Only then should `单据核对1` and `单据核对2` sync the confirmed result.

If Document Checking learns that a check-approved file was placed in formal `Output` before user confirmation/final authorization, it should tell Document Dispatch to withdraw the file to shipment-local `Archive` and notify Automation Monitoring to correct the status. Document Checking must not write directly to `outputs/pending_updates.md`; Document Dispatch or another authorized block records the active correction status when needed.

Include:

- final file placed in `Output`
- template compliance result that survived final approval
- data checking result that survived final approval
- approved exception or user-confirmed rule
- reusable checking lesson or "do not repeat" point

Do not send full shipment history unless it affects active work or a reusable rule.
