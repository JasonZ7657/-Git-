# Mail Communication Process

Status: partially verified SOP.

Use this file to store the verified mail communication workflow.

Mail Handling and mail scanning/indexing automation must also read `SOP Library/WORK_POOL_PROCESS.md` and `SOP Library/MAIL_POOL_PROCESS.md` before acting as part of the Mail Pool.

## Verified Scope

- Mail lookup and attachment review should be read-only by default.
- Sending, deleting, moving, marking, or archiving email requires explicit user confirmation.
- Email drafts should be prepared for user review unless the user explicitly authorizes sending.
- Low-confidence email interpretation, unclear shipment identity, or unsupported attachment extraction must be surfaced for user confirmation.
- For reply-drafting tasks, refresh the local IMAP index first, locate the relevant shipment thread, and draft against the actual sender, subject, and thread context.
- For B/L, draft B/L, export declaration, goods control, SI, VGM, CIPL, and other confirmation replies, use explicit confirmation wording such as `confirmed from our side`, `we confirm the draft`, or `please proceed`; avoid vague `checked` wording when the business meaning is approval or confirmation.
- If mail evidence conflicts with Automation Monitoring status, Mail Handling should send a correction/update list directly to Automation Monitoring for synchronization. Do not automatically change the requested draft into a new follow-up draft unless the user asks for that follow-up.
- Mail Handling must not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts. Mail-supported corrections go to Automation Monitoring as evidence/status packets.
- Correction/update lists to Automation Monitoring must use the six standard status fields when they affect active workflow state: `current_status`, `document_status`, `action_status`, `evidence_source`, `next_action`, and `low_confidence_fields`. `evidence_source` should include mailbox/folder, UID when available, mail date, sender, subject, and attachment/file path when relevant. `low_confidence_fields` should name any field that remains unclear, inferred, conflicting, or unsupported by the email.
- Mail evidence must state what it proves. If the email proves a file was received, write that as `document_status`; if it proves something was sent or confirmed externally, write that as `action_status`; if it only supports an inference, keep the inferred field in `low_confidence_fields` until stronger evidence or user confirmation exists.
- Each correction/update sync must be logged in the mail automation sync history before or at the same time as the handoff. The log should preserve the old monitoring status being corrected, the new mail-supported status, mailbox/UID evidence, timestamp, receiving block, and whether any confidence issue remains. This history is for rollback/audit only and should not be proactively queried during normal work unless the user asks for it.

## Mail Evidence Sync Packet

When Mail Handling sends monitoring-impact evidence to Automation Monitoring, Document Dispatch, or Workflow Creation, use this packet instead of narrative-only wording:

- `shipment`: invoice number, booking number, B/L number, or keyword if invoice is not certain.
- `mail_evidence`: mailbox/folder, UID, date/time with timezone when available, sender, recipient if relevant, subject, attachment names, and thread identifier when available.
- `evidence_type`: `received_attachment`, `sent_action`, `reply_confirmation`, `schedule_change`, `cancellation`, `charge/cost`, `source_conflict`, or `other`.
- `document_status`: what the email proves about document/file lifecycle, or `not applicable`.
- `action_status`: what the email proves about external/internal action closure, or `not applicable`.
- `current_status`: active next-action or blocker state.
- `next_action`: what should happen next and which block should handle it.
- `low_confidence_fields`: exact inferred, unclear, conflicting, or unsupported fields; use `none` only when no known uncertainty affects the next action.
- `do_not_infer`: anything the email does not prove, such as formal Output placement, recipient acceptance, cancellation completion, fee waiver, or file placement in shipment `Input`.

Mail evidence is not a substitute for file placement evidence. An email attachment can prove that a file was received, but it does not prove that the file has been placed in the shipment folder, checked, user-confirmed, or moved to formal Output.

Mail evidence is not a substitute for final Output authority. Sent-mail evidence can prove an action was sent, but it does not prove the underlying document was valid unless the document also has final Output authority and placement evidence.

## Draft Mailbox Permission

Mail Handling may edit/create mailbox drafts only after the user approves the draft text in this Mail Handling block.

Required sequence:

1. Refresh the mail index and locate the relevant thread when replying.
2. Draft the subject/body in this block for user review.
3. Wait for explicit user approval to place it in the mailbox Drafts folder.
4. After approval, create/update only the draft message; do not send the email unless the user separately confirms sending.

Drafts should follow the reusable subject and body style rules in `Templates/mail_style_rules.md`.

Do not rescan the Sent mailbox every time only to imitate formatting. Use the stored style rules first. Newly indexed Sent-mail messages are opportunities to improve or add reusable style rules when the pattern is broadly useful; one-off shipment content should not become a permanent template.

## Important New Mail Reminder Handoff

When read-only IMAP indexing finds a newly received important email, Mail Handling may notify the Consulting block so the user can be reminded.

Important emails include messages that may affect the next action or deadline, such as:

- booking cancellation, cancellation fee, booking release, or carrier/forwarder schedule change
- ETD, vessel/voyage, cut off, closing time, truck, container, seal, or warehouse/loading arrangement changes
- B/L, draft B/L, export declaration, goods control, SI, VGM, CIPL, ISF, or attachment arrival requiring user confirmation or another workflow block
- shipment exception, short shipment, cargo swap, cost/charge, missing data, or conflict with central records/customer rules

Do not notify Consulting for ordinary duplicate replies, signatures, marketing mail, already-handled sent mail, or messages that do not change action/status.

The Consulting handoff should be short and include:

- shipment or keyword if identifiable
- mailbox and UID
- date, sender, and subject
- one-sentence content note
- why it matters
- whether confidence is low and what needs user confirmation

This handoff is a workflow reminder only. It does not authorize sending, deleting, moving, marking, or archiving email.

## Unverified Scope

- Customer-specific email templates are pending unless they are stored in customer rules, SOP files, or the template library.
- Mailbox folder routing beyond current verified workflow records remains pending and must not be guessed.
