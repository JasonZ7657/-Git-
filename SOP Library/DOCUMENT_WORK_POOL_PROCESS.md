# Document Work Pool Process

## Purpose

Define shared document-work-pool rules for Document Creation Pool and Document Checking Pool.

This file is separate from `SOP Library/MAIL_POOL_PROCESS.md`. Mail scanning, mail indexing, mailbox evidence, and draft-mail behavior must follow mail-pool rules, not document-pool rules.

## Covered Pools

- Document Creation Pool: `单据制作1`, `单据制作2`, `单据制作3`.
- Document Checking Pool: `单据核对1`, `单据核对2`.

## Rule Authority

Only Workflow Creation / Master Control and the document work pools may edit this file.

Other blocks may propose changes, but they must not directly edit this document-pool rule.

## Shared Document-Pool Principles

Document creation and checking pools share these document-specific principles:

- active customer templates and template README files are mandatory
- customer rules must be checked before document drafting or approval
- Document Checking approval is not final `Output` placement authority
- `final_output_authority` must be explicit
- draft, checking, user-confirmation, rework, and final placement states must stay separate
- user-confirmed/final lessons may be synced across both document pools
- draft-stage assumptions must not become durable knowledge until confirmed

## Separate Pool Boundaries

Document Creation Pool owns drafting and creation self-check.

Document Checking Pool owns independent template/data checking and error cards.

Neither pool owns mail scanning/indexing, mailbox actions, or monitoring workbook updates.

## Relationship To Other SOP Files

- Creation-specific rules: `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`.
- Checking-specific rules: `SOP Library/DOCUMENT_CHECKING_PROCESS.md`.
- Short document task and handoff templates: `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md`.
- Generic work-pool principles: `SOP Library/WORK_POOL_PROCESS.md`.
- Mail-pool rules: `SOP Library/MAIL_POOL_PROCESS.md`.

If these files conflict, follow `WORKFLOW_GUIDANCE.md` first, then the more specific document-pool or document-role SOP.

## Update History

- 2026-06-27: Created separate document work-pool layer to keep document pool rules distinct from mail pool rules.
