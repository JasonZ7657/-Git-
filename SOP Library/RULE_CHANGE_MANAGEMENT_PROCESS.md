# Rule Change Management Process

Status: standard governance SOP.

## Purpose

Prevent old rules, old wording, and superseded operating interpretations from silently replacing or conflicting with newer confirmed rules.

This SOP applies when a rule or operating interpretation changes meaning. It supports the global rule in `WORKFLOW_GUIDANCE.md`; it does not replace that file.

## Trigger

Use this process before replacing, reversing, or materially changing any existing rule or operating interpretation that affects:

- responsibility or ownership
- document source basis
- external or internal recipient
- workflow trigger
- status field meaning
- pending or monitoring wording
- final Output authority
- file-management or archive behavior
- cross-block handoff or notification behavior

It applies to global rules, SOPs, block-owned execution rules, monitoring rules, pending wording, and temporary shipment-specific operating interpretations when the change can affect future action.

Pure typo fixes, formatting cleanup, broken links, or index updates that do not change meaning do not need the full comparison process. If the meaning change is uncertain, treat it as a triggered change.

## Required Old-Vs-New Comparison

Before the owner replaces the old rule, the acting block must show the user a short comparison:

```text
change_type:
scope:
old_rule_or_old_position:
old_source:
new_rule_or_new_position:
new_source:
difference:
workflow_impact:
affected_blocks:
affected_files_or_records:
recommended_action:
low_confidence_fields:
user_decision_needed:
```

Do not silently replace the rule before the user chooses the accepted position.

## User Confirmation Gate

The replacement may proceed only after the user explicitly confirms the accepted position.

If the user has not confirmed:

- keep the item as low-confidence working context
- do not write it as final durable knowledge
- do not use it to stop or trigger reminders unless the current evidence already requires a safe hold
- ask the responsible block for evidence if the issue is block-specific

## Superseded Cleanup

After user confirmation, the responsible owner must immediately mark or archive the replaced old rule or old wording so it cannot be used as current execution basis.

Cleanup rules:

- If the old wording is in a durable rule file, update that file and, when useful, add an update-history note saying the old position is superseded.
- If the old wording is in `outputs/pending_updates.md`, move or mark it as superseded and archive it when no longer active.
- If the old wording is in monitoring guidance, scripts, workbooks, or generated outputs, Automation Monitoring cleans its owned files.
- If the old wording is in document dispatch, creation, or checking SOPs, the owning document work pool and Workflow Creation clean the relevant files.
- If the old wording is in global or cross-block rules, Workflow Creation / Master Control performs or coordinates the cleanup.
- If multiple files or blocks contain the old wording, each owner cleans its own source of truth; Workflow Creation coordinates cross-block consistency.

## Active-Basis Cleanup

Before reminders, dispatch decisions, monitoring refreshes, schedule generation, or user-facing status summaries, the acting block must exclude user-confirmed superseded rules or old interpretations from the active basis.

Superseded old wording may remain only in archives, update history, or trace-back notes. It must not drive reminders, task packets, monitoring table values, checking conclusions, or file actions.

## Handoff

When a block finds an old rule that may conflict with a newer position, it should send a rule-change proposal to Workflow Creation / Master Control or the rule owner. The proposal should include:

- old wording and source path
- proposed new wording
- why the old wording is wrong or superseded
- impact on active workflow
- affected blocks or files
- whether user confirmation already exists

Workflow Creation must not invent unresolved block-specific details. If the change depends on a block's actual capability or current execution details, Workflow Creation verifies with that block before writing the final rule.

## Update History

- 2026-06-27: Created after user required explicit old-vs-new comparison, user confirmation, and superseded cleanup for rule/operating-position replacements.
