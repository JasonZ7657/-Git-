# API Design

Base path: `/api`

## Health

```text
GET /api/health
```

Returns service health and source availability.

## Dashboard

```text
GET /api/dashboard/summary
GET /api/dashboard/deadlines
GET /api/dashboard/recent-activity
```

Summary fields:

- today_new_mail_count
- new_task_count
- needs_review_count
- failed_or_blocked_count
- urgent_deadline_count
- low_confidence_count

## Mail Center

```text
GET /api/mails
GET /api/mails/{folder}/{uid}
```

Supported query filters:

- `invoice_no`
- `folder`
- `date_from`
- `date_to`
- `has_attachments`
- `needs_attention`

Mail detail must be masked by default.

## Task Center

```text
GET /api/tasks
GET /api/tasks/{task_id}
```

Supported status filters:

- `NEW`
- `ASSIGNED`
- `NEED_REVIEW`
- `DONE`
- `FAILED`
- `BLOCKED`

Task data is derived from pending records, monitor inspect rows, daily schedules, and manual action requests.

## Shipments

```text
GET /api/shipments
GET /api/shipments/{invoice_no}
GET /api/shipments/{invoice_no}/files
GET /api/shipments/{invoice_no}/mails
GET /api/shipments/{invoice_no}/tasks
GET /api/shipments/{invoice_no}/timeline
```

The file API is read-only and returns path metadata only. It must not stream sensitive content by default in Stage 1.

## Agents

```text
GET /api/agents
GET /api/agents/{agent_id}
```

Agent status is evidence-derived, not live process monitoring.

Initial fields:

- agent_id
- display_name
- role
- read_index_path
- backpack_path
- recent_activity
- known_boundary
- source_evidence

## Manual Actions

```text
GET /api/manual-actions
POST /api/manual-actions
POST /api/manual-actions/{id}/cancel
```

Manual actions do not execute workflow operations. They only create reviewable requests in `control_panel/data/manual_actions.jsonl`.

Allowed initial action types:

- `REQUEST_MAIL_DRAFT`
- `REQUEST_DISPATCH_TASK`
- `REQUEST_MONITOR_REFRESH`
- `REQUEST_FILE_REVIEW`
- `REQUEST_USER_CONFIRMATION`

Forbidden action types in Stage 1:

- send mail
- move shipment file
- write pending
- edit monitor workbook
- place formal Output
- submit external system
