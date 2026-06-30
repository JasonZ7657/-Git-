# Data Model

## MailMessage

```text
folder
uid
date_iso
from_display_masked
to_display_masked
subject
invoice_numbers
attachment_count
body_preview_masked
ai_summary
category
dispatch_status
needs_attention
source_evidence
low_confidence_fields
```

## TaskItem

```text
task_id
task_type
source
source_mail_uid
invoice_no
shipment_folder
current_status
document_status
action_status
owner_agent
priority
deadline
next_action
low_confidence_fields
evidence_source
derived_from
```

## ShipmentSummary

```text
invoice_no
customer
booking_no
mbl
volume
vessel_voyage
etd
si_cutoff
vgm_cutoff
current_step
next_action
urgent_flags
document_statuses
action_statuses
shipment_folder
source_evidence
low_confidence_fields
```

## ShipmentFile

```text
invoice_no
area
relative_path
file_name
extension
size_bytes
last_modified
role_guess
is_archive
is_formal_output
is_pending_check
low_confidence_fields
```

## AgentStatus

```text
agent_id
display_name
role
read_index_path
backpack_path
last_seen
recent_success_count
recent_failure_count
current_status
last_error
evidence_source
low_confidence_fields
```

## ManualAction

```text
id
action_type
target_type
target_id
invoice_no
proposed_change
requested_by
status
created_at
reviewed_at
review_result
evidence_source
```

Allowed statuses:

```text
PENDING_REVIEW
CANCELLED
APPROVED_OUTSIDE_PANEL
REJECTED
SUPERSEDED
```
