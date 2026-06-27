# Document Checking Pool

## Purpose

Define the pool-level rule entry for `单据核对1` and `单据核对2`.

Detailed checking process rules remain in `SOP Library/DOCUMENT_CHECKING_PROCESS.md`. This file defines pool ownership and shared-thread behavior.

Shared document-pool rules are in `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`. Mail-pool rules are separate and must not be mixed into this file.

## Rule Authority

Only Workflow Creation / Master Control and the Document Checking Pool may edit this file.

Other blocks may propose changes through Workflow Creation or Document Dispatch, but they must not directly edit this pool rule.

## Pool Members

- `单据核对1`: primary checking lane; use first when available.
- `单据核对2`: secondary checking lane.

## Required Shared Sources

Before checking work, each checking thread must read the relevant central records:

- `WORKFLOW_GUIDANCE.md`
- `SOP Library/WORK_POOL_PROCESS.md`
- `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`
- `SOP Library/DOCUMENT_CHECKING_PROCESS.md`
- relevant document SOP, such as CIPL, SI, VGM, ISF, export declaration, or BL draft guidance
- relevant `Customer Rules/`
- relevant `Templates/` and template README files
- source file paths, draft file paths, and creation self-check note
- `outputs/pending_updates.md` when active status may affect the task

## Pool Sync

Document Checking threads sync reusable lessons only after user-confirmed/final results or Master Control-approved durable rule updates.

Draft-stage findings are not final accepted knowledge until the user confirms, final placement is authorized, or Workflow Creation writes a reusable rule.

## Non-Authority

Document Checking Pool must not directly edit:

- `WORKFLOW_GUIDANCE.md`
- `outputs/pending_updates.md`
- `Document Status 自动化监控` workbook files
- monitoring workbook generation scripts

Checking results must be sent through Document Dispatch or Automation Monitoring as a standard handoff/evidence package.

## Update History

- 2026-06-27: Created pool-level rule entry for Document Checking Pool.
