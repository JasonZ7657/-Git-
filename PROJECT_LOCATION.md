# Thai Docs Project Location

Status: active local workspace moved.

## Active Workspace

Use this path for future local work on this computer:

```text
E:\泰国单证
```

## Previous Workspace

The previous workspace is now a legacy/reference copy unless the user explicitly asks to use it:

```text
C:\Users\Administrator\Desktop\泰国单证
```

## Local Backup

A full local backup was created before migration:

```text
D:\ThaiDocs_Backups\泰国单证_backup_20260627_161038
```

Copy logs:

```text
D:\ThaiDocs_Backups\logs\backup_20260627_161038.log
D:\ThaiDocs_Backups\logs\migrate_to_E_20260627_161038.log
```

## Migration Notes

- Migration time: 2026-06-27 16:10 Asia/Bangkok.
- Migration copied the project files needed for operation, including `.env` for this local machine.
- `node_modules` and temporary Drive connector folders `.tmp.drivedownload` / `.tmp.driveupload` were excluded to avoid link/cached-folder issues.
- Future file reads/writes should use the active workspace path on E drive.
- New Codex projects or replacement Master Control threads should first read `MASTER_CONTROL_MIGRATION_PACKET.md`.
