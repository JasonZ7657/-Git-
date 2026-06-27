# Thai Docs Project Location

Status: active local workspace restored to the desktop C drive.

## Active Workspace

Use this path for normal daily local work on this computer:

```text
C:\Users\Administrator\Desktop\泰国单证
```

## Travel / Backup Workspace

The E drive copy is retained as a travel / backup workspace. Use it only when the user explicitly switches to travel mode or asks to work from E drive:

```text
E:\泰国单证
```

## Local Backup

A full local backup was created before migration:

```text
D:\ThaiDocs_Backups\泰国单证_backup_20260627_161038
```

A second backup was created before restoring the active workspace to C drive:

```text
D:\ThaiDocs_Backups\泰国单证_C_before_return_20260627_162421
```

Copy logs:

```text
D:\ThaiDocs_Backups\logs\backup_20260627_161038.log
D:\ThaiDocs_Backups\logs\migrate_to_E_20260627_161038.log
D:\ThaiDocs_Backups\logs\C_before_return_20260627_162421.log
D:\ThaiDocs_Backups\logs\return_E_to_C_20260627_162445.log
```

## Migration Notes

- Migration to E drive time: 2026-06-27 16:10 Asia/Bangkok.
- Active workspace restored to C drive time: 2026-06-27 16:24 Asia/Bangkok.
- The E drive copy still contains the project files needed for travel-mode operation, including `.env` for this local machine.
- `node_modules` and temporary Drive connector folders `.tmp.drivedownload` / `.tmp.driveupload` were excluded to avoid link/cached-folder issues.
- Future normal-office file reads/writes should use the active workspace path on C drive.
- E drive should not be treated as active unless the user explicitly switches to travel mode.
- New Codex projects or replacement Master Control threads should first read `MASTER_CONTROL_MIGRATION_PACKET.md`.
