# Document Task And Handoff Templates

## Purpose

Provide short copy-ready templates for document dispatch, document creation handoff, and document checking handoff.

These templates do not replace the full SOP rules. They are the minimum fields required to avoid missing `final_output_authority`, template status, source authority, low-confidence fields, or next action during routine or urgent work.

## Template Rules

- Use these templates for CIPL, SI, VGM, ISF, Draft B/L, export declaration, and other document-flow tasks.
- Keep fields explicit. If a field is unknown, write `unknown` and list it under `low_confidence_fields`.
- If `final_output_authority` is missing or unclear, write `none`.
- Do not use vague status words such as `done`, `approved`, `checked`, or `completed` without the required fields.
- For Mail Pool evidence, use `SOP Library/MAIL_COMMUNICATION_PROCESS.md` / Mail Evidence Sync Packet instead of these document templates.
- Every dispatch task, creation handoff, and checking handoff must include `workspace_root`. The default normal-office value is `C:\Users\Administrator\Desktop\泰国单证`.
- If any package contains an `E:\泰国单证` path without explicit user-declared travel mode or user-specified E drive use, treat the path as low confidence and confirm or convert it to the active C drive workspace before execution.

## Dispatch Task Packet

Use this when Document Dispatch assigns work to Document Creation or Document Checking.

```text
handoff_type: dispatch_task
workspace_root: C:\Users\Administrator\Desktop\泰国单证
shipment:
customer:
document_type:
assigned_to:
task_goal:
shipment_folder:
source_files:
source_authority_by_field:
template_path:
customer_rule_path:
template_verification_status: verified / provisional_first_use / unknown
final_output_authority: none / user_confirmed / pre-authorized
known_risks:
low_confidence_fields:
do_not_touch:
reasoning_quality_required: xhigh / high / not available but high-quality required
next_action:
```

Required minimum for urgent dispatch:

```text
shipment:
workspace_root:
document_type:
assigned_to:
source_files:
template_path:
template_verification_status:
final_output_authority:
low_confidence_fields:
do_not_touch:
next_action:
```

## Creation Handoff Package

Use this when Document Creation creates a draft, finds a blocker, completes rework, places an authorized final file, withdraws a mistaken Output file, or needs another block to take file action.

```text
handoff_type: draft_created / blocker_found / rework_completed / final_output_placed / misplaced_withdrawn / file_action_needed
workspace_root: C:\Users\Administrator\Desktop\泰国单证
shipment:
customer:
document_type:
document_status:
action_status:
current_status:
file_paths:
self_check_note_path:
key_values:
blocker_or_error_card:
low_confidence_fields:
final_output_authority: none / user_confirmed / pre-authorized
formal_output_touched: yes / no
evidence_source:
next_action:
```

Required minimum for urgent creation handoff:

```text
handoff_type:
workspace_root:
shipment:
document_type:
file_paths:
self_check_note_path:
blocker_or_error_card:
low_confidence_fields:
final_output_authority:
formal_output_touched:
next_action:
```

## Checking Handoff Package

Use this when Document Checking reports a checking result, returns an error card, asks for user confirmation, or flags a status correction.

```text
handoff_type: checking_result / file_action_needed / status_correction
workspace_root: C:\Users\Administrator\Desktop\泰国单证
shipment:
customer:
document_type:
checked_files:
template_result: pass / fail / provisional_pending_user / not applicable
data_result: pass / fail / blocked / low_confidence
conclusion: 需要返工 / 可提交用户确认 / 用户已确认可放 Output
error_card:
low_confidence_fields:
final_output_authority: none / user_confirmed / pre-authorized
formal_output_touched: yes / no
evidence_source:
next_action:
```

Required minimum for urgent checking handoff:

```text
handoff_type: checking_result
workspace_root:
shipment:
document_type:
checked_files:
template_result:
data_result:
conclusion:
error_card:
low_confidence_fields:
final_output_authority:
next_action:
```

## Conclusion Labels

Document Checking conclusions must use only:

- `需要返工`: blocking issue found; return a specific error card or user question.
- `可提交用户确认`: no blocking issue found by checking, but user/final authorization is still missing.
- `用户已确认可放 Output`: user has confirmed this exact file/task, or the task packet already had `final_output_authority: user_confirmed` or `pre-authorized`.

## Update History

- 2026-06-27: Created short document task and handoff templates after all-block self-check identified missing-field risk during urgent work.
- 2026-06-27: Added `workspace_root` to dispatch, creation, and checking packages after C-drive active workspace restoration; E-drive paths are low confidence unless user-declared travel mode applies.
