# Document Creation Pool

## Purpose

Define the pool-level rule entry for `单据制作1`, `单据制作2`, and `单据制作3`.

Detailed creation quality rules remain in `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`. This file defines pool ownership and shared-thread behavior.

Shared document-pool rules are in `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`. Mail-pool rules are separate and must not be mixed into this file.

## Rule Authority

Only Workflow Creation / Master Control and the Document Creation Pool may edit this file.

Other blocks may propose changes through Workflow Creation or Document Dispatch, but they must not directly edit this pool rule.

## Pool Members

- `单据制作1`: primary creation lane; use first when available.
- `单据制作2`: secondary creation lane.
- `单据制作3`: retained overflow/backup creation lane.

## Required Shared Sources

Before document creation work, each creation thread must read the relevant central records:

- `WORKFLOW_GUIDANCE.md`
- `SOP Library/WORK_POOL_PROCESS.md`
- `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md`
- `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`
- relevant document SOP, such as CIPL, SI, VGM, or ISF
- relevant `Customer Rules/`
- relevant `Templates/` and template README files
- relevant shipment folder and active source files
- `outputs/pending_updates.md` when active status may affect the task

## Pool Sync

Document Creation threads sync reusable lessons only after user-confirmed/final results, not after unconfirmed draft-stage assumptions.

The completing creation thread, or Document Dispatch on its behalf, should share final reusable lessons with the creation pool and Document Checking when a final Output placement reveals a reusable template, data, or error-prevention rule.

## Non-Authority

Document Creation Pool must not directly edit:

- `WORKFLOW_GUIDANCE.md`
- `outputs/pending_updates.md`
- `Document Status 自动化监控` workbook files
- monitoring workbook generation scripts

Status and evidence must be sent through Document Dispatch or Automation Monitoring.

## Update History

- 2026-06-27: Created pool-level rule entry for Document Creation Pool.
