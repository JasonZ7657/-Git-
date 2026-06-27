# Automation Monitoring Process

## Purpose

Define the block-level rule entry for Automation Monitoring.

Detailed FOB monitoring principles are in `SOP Library/FOB_SHIPMENT_MONITORING_PROCESS.md`. Detailed execution logic remains in `outputs/monitoring_guidance.md`, which Automation Monitoring owns.

## Rule Authority

Only Workflow Creation / Master Control and Automation Monitoring may edit this file.

Other blocks may propose changes through Workflow Creation or Automation Monitoring, but they must not directly edit this block rule.

## Owned Scope

Automation Monitoring owns:

- `Document Status 自动化监控` workbook files
- monitoring workbook generation scripts
- monitoring workbook refresh/replacement/versioning
- `outputs/monitoring_guidance.md`
- reminder execution logic
- cleaned active basis before user-facing reminders
- pre-reminder self-verification for self-checkable facts

## Cross-Block Boundary

Other blocks send evidence/status packets to Automation Monitoring when monitoring status may change. Automation Monitoring decides how to reconcile evidence and update monitoring outputs.

Automation Monitoring should escalate to Workflow Creation only when a change affects global authority, folder standards, archive policy, workflow infrastructure, or durable central rules.

## Update History

- 2026-06-27: Created block-level rule entry for Automation Monitoring.
