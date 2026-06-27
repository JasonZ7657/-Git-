# Mail IMAP Read-Only Setup

This workflow is for `jianong.zhu@dingshenggroup.com`.

## Purpose

Use IMAP in read-only mode so the mail workflow can inspect message headers, full messages, and attachments without sending, deleting, moving, or marking mail as read.

## Default Settings

```text
Account: jianong.zhu@dingshenggroup.com
IMAP host: imap.qiye.163.com
Port: 993
Encryption: SSL/TLS
Mailbox: INBOX
```

## Safe First Test

Run the local checker:

```powershell
python tools\imap_readonly_check.py
```

It will ask for the client authorization code in the terminal. The code is not saved by the script.

The default test only fetches headers:

- Date
- From
- To
- Subject

It uses read-only mailbox selection and `BODY.PEEK`, so it should not mark messages as read.

## Full Message And Attachment Access

The mail workflow is allowed to view complete message content and attachment details.

Show full message previews and attachment names:

```powershell
python tools\imap_readonly_check.py --full --limit 5
```

Show attachment names and sizes without body preview:

```powershell
python tools\imap_readonly_check.py --attachments --limit 5
```

Download attachments from selected recent messages:

```powershell
python tools\imap_readonly_check.py --download-attachments --limit 5
```

Attachments are saved under:

```text
outputs/mail/attachments/
```

## Optional Environment Variables

You can set these locally if needed:

```powershell
$env:THAI_DOCS_MAIL_ACCOUNT="jianong.zhu@dingshenggroup.com"
$env:THAI_DOCS_IMAP_HOST="imap.qiye.163.com"
$env:THAI_DOCS_IMAP_PORT="993"
$env:THAI_DOCS_IMAP_SSL="true"
$env:THAI_DOCS_IMAP_MAILBOX="INBOX"
$env:THAI_DOCS_IMAP_AUTH_CODE="<client authorization code>"
```

Do not commit real authorization codes. `.env`, `.env.*`, `mail.local.json`, and `imap.local.json` are ignored by Git.

## Operating Rules

- Default mode is read-only.
- Do not send, delete, move, archive, or mark messages without explicit user confirmation.
- The mail workflow may read full email content and attachment lists.
- The mail workflow may download attachments for shipment processing.
- The mail workflow may create or edit mailbox drafts only after the user approves the draft text in the Mail Handling block.
- Creating or editing a draft does not authorize sending. Sending still requires a separate explicit user confirmation.
- Keep all mail access read-only by default.
- Do not send, delete, move, archive, or mark messages without explicit user confirmation.
- Prefer shipment-specific scopes, such as invoice number, booking number, customer, or latest N messages.

## Reply Draft Rule

When the user asks Mail Handling to draft a reply to an email, refresh the local mail index first, then locate the relevant shipment email thread before drafting.

Required sequence:

1. Sync the local header index for the relevant recent period and folders.
2. Search by invoice number, booking number, declaration number, BL number, forwarder, or subject keyword.
3. Open the matched message/thread in read-only mode.
4. Draft the reply based on the actual sender, subject, thread context, requested business action, and `Templates/mail_style_rules.md`.
5. Show the subject/body in this Mail Handling block for user approval before placing it in the mailbox Drafts folder.
6. If the relevant thread cannot be found, clearly state that the draft is low-confidence and ask the user to paste or identify the email.

For confirmation replies about B/L, draft B/L, export customs declaration, goods control, SI, VGM, CIPL, or similar documents, use explicit wording such as `confirmed from our side`, `we confirm the draft`, or `please proceed`. Avoid vague wording such as `checked` when the business meaning is confirmation or approval.

Do not rescan Sent mail every time only to copy formatting. Use the reusable mail style rules first. Newly indexed Sent messages are opportunities to update those rules when they reveal a reusable subject/body pattern.

If mail evidence conflicts with Automation Monitoring status, Mail Handling should send a correction/update list directly to Automation Monitoring for synchronization. Do not automatically replace the requested draft with a new follow-up draft unless the user explicitly asks for that follow-up.

Before or while sending the correction/update handoff, record an audit entry in:

```text
outputs/mail/automation_sync_history/
```

The entry should preserve the old monitoring status being corrected, the new mail-supported status, mailbox/UID evidence, timestamp, receiving block, and any remaining low-confidence field. This history exists for rollback/audit only. Do not proactively query it during normal work unless the user asks for it.

## Important New Mail Reminder Rule

If the mail index finds a newly received important email, Mail Handling may notify the Consulting block so the user can be reminded.

Treat a new email as important only when it may change a next action, deadline, cost, or shipment/document status. Examples:

- booking cancellation, cancellation fee, booking release, or schedule change
- ETD, vessel/voyage, cut off, closing time, truck, container, seal, or loading arrangement changes
- B/L, draft B/L, export declaration, goods control, SI, VGM, CIPL, ISF, or attachment arrival requiring confirmation or workflow handoff
- shipment exception, short shipment, cargo swap, cost/charge, missing data, or conflict with central records/customer rules

Do not notify Consulting for duplicate replies, signatures, marketing mail, already-handled sent mail, or messages that do not change action/status.

Consulting handoff format:

```text
Important new mail:
- Shipment/keyword:
- Mailbox/UID:
- Date/from/subject:
- Content note:
- Why it matters:
- Low-confidence/user-confirmation needed:
```

This is only a workflow reminder. It does not authorize sending, deleting, moving, marking, or archiving email.

## Fast Local Mail Index

For daily shipment checks, use the local read-only header index first instead of scanning full messages every time.

The basic index stores mailbox, UID, Date, From, To, Cc, Subject, Message-ID, and thread headers. It does not store the authorization code.

For reply drafting and monitoring comparison, use the preview mode. It stores a short body preview, so search results can quickly show what the email is about. Attachment names and full attachments are fetched only after a message is selected.

Default short-preview folders:

```text
LCC
INBOX
Sent mailbox (&XfJT0ZAB-)
```

Normal sync scans all selectable mailboxes for the basic header index. Short content notes are limited to the three folders above unless the user gives a specific reason to preview another mailbox.

Refresh recent headers:

```powershell
python tools\imap_mail_index.py sync --days 14
```

Refresh recent headers with short content notes, recommended for reply tasks:

```powershell
python tools\imap_mail_index.py sync --days 7 --with-preview
```

This scans all selectable mailboxes for basic headers. With `--with-preview`, only `LCC`, `INBOX`, and the sent mailbox store short content notes. Other mailboxes remain header-only.

Normal `sync` is incremental and scans newest to oldest. Each mailbox keeps its own IMAP UID stop point, so the next scan only reads messages newer than the latest indexed UID for that mailbox. The stop points are separate for `LCC`, `INBOX`, and the sent mailbox. Once the scan reaches the existing stop point, it does not continue into older mail.

Use a full rescan only when rebuilding the index or backfilling old previews:

```powershell
python tools\imap_mail_index.py sync --days 7 --with-preview --full-rescan
```

Automatic scanning must respect the night quiet window. Do not run automatic mail scans during UTC `16:00` to next-day `00:30`, which is Thailand time `23:00` to next-day `07:30`.

Use this command for automatic scheduled scans:

```powershell
python tools\imap_mail_index.py sync --days 14 --with-preview --respect-quiet-hours --report-new
```

With `--report-new`, each run writes the latest new-key-mail report to:

```text
outputs/mail/index/latest_new_mail_report.md
```

The report includes only newly indexed messages in the key folders `LCC`, `INBOX`, and sent mail. Other mailboxes are still indexed as headers only but are not included in the user-facing new-mail checklist unless a task explicitly asks for them.

Manual searches requested by the user may still run during this window; the quiet window is for automatic scans only.

If `python` is not available in the current PowerShell session, use the bundled runtime:

```powershell
$py="C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
& $py tools\imap_mail_index.py sync --days 14
& $py tools\imap_mail_index.py sync --days 7 --with-preview
```

Refresh only selected mailboxes:

```powershell
python tools\imap_mail_index.py sync --days 14 --folders LCC sent
```

Search the local index:

```powershell
python tools\imap_mail_index.py search TDHLCC26333
python tools\imap_mail_index.py search TDHLCC26333 BKKGJ7704900
python tools\imap_mail_index.py search EBKG17241233 --folder sent
```

Open a matched message after `search` returns its folder and UID:

```powershell
python tools\imap_mail_index.py show --folder LCC --uid 176
```

Show a message and download its attachments to a scoped working folder:

```powershell
python tools\imap_mail_index.py show --folder LCC --uid 176 --download-attachments --attachment-dir outputs\mail\attachments\TDHLCC26333
```

Operational sequence:

1. Sync recent headers. For reply drafting or monitoring comparison, use `--with-preview`. Normal sync uses each mailbox's UID stop point and only reads new mail. Scheduled automatic scans must include `--respect-quiet-hours`.
2. Search by invoice number, booking number, customer, forwarder, or subject keyword.
3. Use the search-result `Note` line to quickly understand the email content.
4. Compare matches with Automation Monitoring.
5. Fetch full body or attachments only for selected messages.
6. Do not send, delete, move, archive, or mark messages without explicit user confirmation.
