# Data Sources

## Existing Read Sources

| Area | Source | Use | Write Allowed |
| --- | --- | --- | --- |
| Mail index | `outputs/mail/index/mail_index.sqlite3` | Mail Center list/detail, recent mail count, invoice extraction | No |
| New mail report | `outputs/mail/index/latest_new_mail_report.md` | dashboard new-mail summary | No |
| Pending board | `outputs/pending_updates.md` | Task Center, dashboard needs-review/failed/blocked counts | No |
| Daily schedules | `outputs/daily_schedules/*.md` | deadline reminders and daily view | No |
| Booking data | `outputs/booking_data.json` | shipment summaries and booking facts | No |
| Monitor inspect | latest `outputs/Document Status 自动化监控 V*.xlsx.inspect.ndjson` | shipment status, action closure, current steps | No |
| Shipments | `Shipments/` | shipment file inventory and version history | No |
| Block indexes | `SOP Library/Block Read Index/*.md` | Agent Status source links and block scope | No |
| Block backpacks | `区块背包/*/README.md` | Agent Status support-space links | No |

## Control Panel Write Source

| Area | Source | Use |
| --- | --- | --- |
| Manual action requests | `control_panel/data/manual_actions.jsonl` | user-created requests awaiting external review |

No Stage 1 API may write outside `control_panel/data/`.

## Low-Confidence Rules

If sources disagree, the API should return a low-confidence marker instead of silently choosing a winner.

Common low-confidence cases:

- pending says one status while monitor inspect says another
- latest daily schedule appears older than monitor inspect or pending evidence
- shipment folder contains multiple candidate files with similar names
- mail evidence proves a message was sent/received but not attachment content
- data source contains mojibake or unreadable text

## Sensitive Data

The API should mask:

- full email addresses by default
- authorization-like strings
- local `.env` values
- mailbox secrets
- long raw email bodies unless explicitly requested in a safe local view
