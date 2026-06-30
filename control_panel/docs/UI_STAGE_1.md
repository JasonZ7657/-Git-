# Stage 1 UI Plan

## Dashboard

Cards:

- today new mail
- new tasks
- needs human review
- failed or blocked tasks
- urgent deadlines
- low-confidence items

Sections:

- urgent deadlines
- waiting for user
- recent mail
- recent workflow activity

## Mail Center

Table columns:

- date
- from
- subject
- invoice numbers
- attachment count
- summary
- category
- dispatch status

Detail panel:

- masked sender and recipients
- body preview
- attachments summary
- related shipments
- related tasks
- create manual action request

## Task Center

Table columns:

- task type
- source
- shipment
- current status
- responsible agent
- priority
- deadline
- next action

Filters:

- NEW
- ASSIGNED
- NEED_REVIEW
- DONE
- FAILED
- BLOCKED

## Shipment Page

Sections:

- booking information
- document statuses
- action statuses
- related mails
- related tasks
- file inventory
- timeline
- low-confidence fields

## Agent Status

Show evidence-derived status only:

- block name
- role
- read index
- backpack
- recent evidence
- known boundary
- last error if available

Do not claim live runtime status unless a live status source is added and approved.

## UI Language Readiness

Northstar should stay i18n-ready before any full multilingual build.

Allowed for UI labels:

- navigation labels
- page titles
- button text
- disabled-action text
- static help text
- empty and error states
- readiness and review-queue guidance
- form labels

Do not translate or wrap evidence-backed business values:

- API enums and DB status values
- request_type, target_block, approval_status, redaction_status, and priority
- source evidence and low-confidence field names
- mail subjects or masked body previews
- file names, relative paths, invoice numbers, booking numbers, customer codes,
  vessel/voyage text, schedule text, monitor text, and shipment metadata

Security boundary:

- no external translation service
- no localStorage, sessionStorage, or cookie preference storage unless separately
  approved
- no API, DB schema, queue schema, or manual-action lifecycle changes for
  language readiness
