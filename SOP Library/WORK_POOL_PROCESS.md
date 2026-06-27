# Work Pool Process

## Purpose

Define shared operating rules for workflow work pools. A work pool is a group of threads or automations that perform related work and must use a shared ownership and synchronization model.

This file contains only generic work-pool principles. It must not mix document-specific rules with mail-specific rules.

Current work pools:

- Document Work Pools: Document Creation Pool (`单据制作1`, `单据制作2`, `单据制作3`) and Document Checking Pool (`单据核对1`, `单据核对2`).
- Mail Pool: Mail Handling plus mail scanning/indexing automation.

## Rule Authority

Work-pool rules sit below `WORKFLOW_GUIDANCE.md` and above individual thread habits.

Only Workflow Creation / Master Control and the owning work pool may edit that pool's rule file. Other blocks may propose changes, but they must not directly edit the pool rule.

If a pool rule would affect global authority, another block's workflow, `outputs/pending_updates.md` permission, monitoring workbook ownership, formal `Output` authority, customer rules, template registry standards, or cross-block status schema, it must be escalated to Workflow Creation / Master Control before it is written.

Document Work Pools and Mail Pool must keep their execution rules separate. Shared content belongs here only when it is truly generic, such as edit authority, shared-brain behavior, and standard handoff discipline.

## Shared-Brain Requirement

Threads in the same pool must use the same:

- central records
- applicable SOP files
- applicable authority boundaries
- low-confidence handling
- standard handoff packages
- reusable lessons after confirmed results

Do not let pool threads build separate private standards from chat history. Durable lessons must be moved into the correct source-of-truth file.

## Pool Handoff Requirement

Every pool handoff must be specific enough that another thread in the same pool can continue without rereading the whole chat.

When Workflow Creation / Master Control requests pool self-check or diagnostic feedback, the pool or thread must send the result back to Workflow Creation / Master Control. A result left only in the local thread is not considered delivered.

Use the existing standard handoff package when applicable:

- shipment and document/task type
- current source files
- file paths produced or checked
- key values
- blockers or error cards
- low-confidence fields
- final_output_authority
- whether formal Output was touched
- next action

## Update History

- 2026-06-27: Added rule that Master Control self-check/diagnostic requests must be returned to Workflow Creation, not only completed locally.
- 2026-06-27: Created work-pool rule layer after user approved shared work-pool terminology and edit-permission boundary.
