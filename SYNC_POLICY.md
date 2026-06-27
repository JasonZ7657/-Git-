# Thai Docs Sync Policy

## Purpose

Define what belongs in GitHub and what belongs in Google Drive for the Thai documentation project.

## GitHub Is The Project-Brain Backup

GitHub should store reusable knowledge and lightweight project structure:

- `WORKFLOW_GUIDANCE.md`
- `SOP Library/`
- `Knowledge Base/`
- `Customer Rules/`
- `Lessons Learned/`
- `Special Cases/`
- `tools/` scripts and non-secret documentation
- template README/index files and mail text templates
- active text/json status files that are safe to version

GitHub should not store routine shipment PDFs, Excel shipment files, generated previews, mail caches, local credentials, or machine-specific runtime files.

## Google Drive Is The Business-File Backup

Google Drive should store business files and restore snapshots:

- `Shipments/`
- root `Archive/`
- actual template workbooks under `Templates/`
- `台账整理/`
- monitoring workbooks and business output snapshots
- business email attachments when they are needed as evidence

## Never Sync

Do not sync:

- `.env`
- authorization codes
- IMAP passwords
- mail index databases
- `.git/`
- `node_modules/`
- local temp folders
- Codex internal folders

## Current Rule

One file type should have one active source of truth. GitHub is the active source for reusable rules and SOPs. Google Drive is the active source for business-file backups.
