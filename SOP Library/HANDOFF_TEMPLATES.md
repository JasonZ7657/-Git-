# Handoff Templates

## Creation Handoff

```yaml
handoff_type: draft_created
shipment_id: DEMO00001
document_type: invoice_pack
workspace_root: <workspace-root>
draft_path: examples/demo-attachments/demo_invoice.txt
self_check_note: examples/demo-workflow/self-check-note.md
low_confidence_fields: []
final_output_authority: not_granted
delivered_to_thread: Document Dispatch
```

## Checking Handoff

```yaml
handoff_type: checking_completed
shipment_id: DEMO00001
result: ready_for_user_review
errors_found: []
low_confidence_fields:
  - field: loading_time
    reason: demo field intentionally omitted
formal_output_touched: false
delivered_to_thread: Document Dispatch
```
