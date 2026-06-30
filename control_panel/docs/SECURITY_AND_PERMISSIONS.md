# Security And Permissions

## Core Rule

The control panel is a local read-first console. It must not become an automation authority.

## Secrets

Never return or display:

- `.env` values
- mailbox passwords
- authorization codes
- tokens
- machine-specific secrets
- raw connector credentials

`.env` must remain ignored by Git.

## Mail Safety

Stage 1 may read from the local mail index only.

It must not:

- send mail
- move mail
- delete mail
- mark mail
- archive mail
- download new attachments into shipment folders

Full email addresses and long raw bodies should be masked by default.

## Workflow Safety

Stage 1 must not:

- edit `outputs/pending_updates.md`
- edit monitor workbooks
- edit monitor scripts
- place formal Output
- move or rename shipment files
- edit Customer Rules or Templates
- submit external CO or carrier systems

## Manual Action Queue

Buttons may create requests only in:

```text
control_panel/data/manual_actions.jsonl
```

A manual action request is not proof that the action has been completed.

The responsible workflow block or user must confirm and execute outside the panel under existing workflow rules.

## Display Rules

Show low-confidence markers when:

- a source is stale
- two sources conflict
- evidence proves only an email/action but not content validity
- file role is inferred from filename only
- content includes possible mojibake

Do not hide uncertainty from the user.
