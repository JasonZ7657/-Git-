# Rule Ownership Map

## Purpose

Map each durable rule source to its owner, edit authority, and primary readers.

This file does not replace the rule files themselves. It is an index for where rules belong and who may edit them. Rule content should stay in its single source of truth.

## Priority Reminder

Rule priority remains:

1. User's latest explicit instruction.
2. `WORKFLOW_GUIDANCE.md`.
3. Specialized source-of-truth files.
4. `outputs/pending_updates.md` for active temporary status only.
5. Archives, historical chats, and old working records for trace-back only.

If this map conflicts with `WORKFLOW_GUIDANCE.md`, follow `WORKFLOW_GUIDANCE.md` and ask Workflow Creation / Master Control to clean up the conflict.

## Global Rules

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `WORKFLOW_GUIDANCE.md` | Workflow Creation / Master Control | Workflow Creation / Master Control only | All blocks |
| `MASTER_CONTROL_MIGRATION_PACKET.md` | Workflow Creation / Master Control | Workflow Creation / Master Control only | New Master Control, all blocks during rebuild |
| `Knowledge Base/` | Workflow Creation / Master Control | Workflow Creation / Master Control; relevant block may propose updates | All blocks during startup, consolidation, or migration |
| `Knowledge Base/MONTHLY_KNOWLEDGE_MANAGEMENT.md` | Workflow Creation / Master Control | Workflow Creation / Master Control | All blocks |
| `SOP Library/RULE_CHANGE_MANAGEMENT_PROCESS.md` | Workflow Creation / Master Control | Workflow Creation / Master Control | All blocks |

## Generic Work-Pool Rules

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/WORK_POOL_PROCESS.md` | Workflow Creation / Master Control | Workflow Creation / Master Control; affected pool may propose updates | Document Work Pools, Mail Pool, Document Dispatch |
| `SOP Library/RULE_OWNERSHIP_MAP.md` | Workflow Creation / Master Control | Workflow Creation / Master Control | All blocks |

## Document Work Pools

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/DOCUMENT_WORK_POOL_PROCESS.md` | Document Work Pools + Workflow Creation | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `SOP Library/DOCUMENT_CREATION_POOL.md` | Document Creation Pool | Workflow Creation / Master Control and Document Creation Pool | Document Creation Pool, Document Dispatch |
| `SOP Library/DOCUMENT_CHECKING_POOL.md` | Document Checking Pool | Workflow Creation / Master Control and Document Checking Pool | Document Checking Pool, Document Dispatch |
| `SOP Library/DOCUMENT_DISPATCH_PROCESS.md` | Document Dispatch | Workflow Creation / Master Control and Document Dispatch | Document Dispatch, Document Creation Pool, Document Checking Pool, Automation Monitoring |
| `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md` | Document Dispatch + Document Work Pools | Workflow Creation / Master Control, Document Dispatch, and Document Work Pools | Document Dispatch, Document Creation Pool, Document Checking Pool |
| `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md` | Document Creation Pool | Workflow Creation / Master Control and Document Creation Pool | Document Creation Pool, Document Dispatch, Document Checking Pool |
| `SOP Library/DOCUMENT_CHECKING_PROCESS.md` | Document Checking Pool | Workflow Creation / Master Control and Document Checking Pool | Document Checking Pool, Document Dispatch, Document Creation Pool |

## Document-Type Rules

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/CIPL_PROCESS.md` | Document Creation Pool + Document Checking Pool | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `SOP Library/SI_PROCESS.md` | Document Creation Pool + Document Checking Pool | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `SOP Library/VGM_PROCESS.md` | Document Creation Pool + Document Checking Pool | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `SOP Library/ISF_PROCESS.md` | Document Creation Pool + Document Checking Pool | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `SOP Library/EXPORT_DECLARATION_PROCESS.md` | Document Checking Pool | Workflow Creation / Master Control and Document Checking Pool | Document Checking Pool, Document Dispatch |
| `SOP Library/BL_DRAFT_CHECKING_PROCESS.md` | Document Checking Pool | Workflow Creation / Master Control and Document Checking Pool | Document Checking Pool, Document Dispatch, Automation Monitoring when B/L status affects reminders |
| `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md` | Document Work Pools + Template governance | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool |

## Mail Pool

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/MAIL_POOL_PROCESS.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling, mail scanning/indexing automation |
| `SOP Library/MAIL_COMMUNICATION_PROCESS.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling, mail scanning/indexing automation, Automation Monitoring when mail evidence affects status |
| `tools/MAIL_IMAP_READONLY.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling, mail scanning/indexing automation |
| `Templates/mail_style_rules.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling |
| `Templates/sun_ocean_truck_booking_email.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling, Automation Monitoring when truck booking reminders apply |
| `Templates/wechat_shipping_details_reminder.md` | Mail Pool | Workflow Creation / Master Control and Mail Pool | Mail Handling, Automation Monitoring when reminder wording applies |

## Automation Monitoring

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/AUTOMATION_MONITORING_PROCESS.md` | Automation Monitoring | Workflow Creation / Master Control and Automation Monitoring | Automation Monitoring, Workflow Creation |
| `SOP Library/FOB_SHIPMENT_MONITORING_PROCESS.md` | Automation Monitoring + Workflow Creation | Workflow Creation / Master Control and Automation Monitoring | Automation Monitoring, Document Dispatch, Mail Pool, Consulting |
| `outputs/monitoring_guidance.md` | Automation Monitoring | Automation Monitoring; Workflow Creation may review global conflicts but should not directly edit execution details unless user authorizes | Automation Monitoring |
| `tools/build_document_status_tracker*.mjs` | Automation Monitoring | Automation Monitoring only unless user explicitly reassigns | Automation Monitoring |
| `outputs/Document Status 自动化监控*.xlsx` | Automation Monitoring | Automation Monitoring only | Automation Monitoring; other blocks may read when permitted |

## Ledger Management

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/LEDGER_PROCESS.md` | Ledger Management | Workflow Creation / Master Control and Ledger Management | Ledger Management |
| `SOP Library/KINGDEE_ETD_PROCESS.md` | Ledger Management | Workflow Creation / Master Control and Ledger Management | Ledger Management |

## Consulting

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `SOP Library/CONSULTING_PROCESS.md` | Consulting | Workflow Creation / Master Control and Consulting | Consulting, Workflow Creation |

## Customer, Template, Shipment, and Archive Rules

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `Customer Rules/README.md` | Workflow Creation / Master Control | Workflow Creation / Master Control | Document Work Pools, Document Dispatch, Consulting |
| `Customer Rules/Amcor.md` | Customer Rules governance | Workflow Creation / Master Control; Document Work Pools may propose updates | Document Work Pools, Document Dispatch |
| `Customer Rules/Prosvic.md` | Customer Rules governance | Workflow Creation / Master Control; Document Work Pools may propose updates | Document Work Pools, Document Dispatch |
| `Customer Rules/Other Customers.md` | Customer Rules governance | Workflow Creation / Master Control | Document Work Pools when relevant |
| `Templates/README.md` | Template governance | Workflow Creation / Master Control | Document Work Pools, Document Dispatch |
| `Templates/<Customer>/README.md` | Template governance | Workflow Creation / Master Control; Template owner or Document Work Pools may propose updates | Document Work Pools, Document Dispatch |
| `Shipments/README.md` | File/folder governance | Workflow Creation / Master Control; Automation Monitoring and Document Dispatch may propose updates | All blocks that touch shipment files |
| `Archive/README.md` | Archive governance | Workflow Creation / Master Control; Automation Monitoring and Document Dispatch may propose updates | All blocks that archive or read canceled shipments |

## Lessons and Special Cases

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `Lessons Learned/README.md` | Workflow Creation / Master Control | Workflow Creation / Master Control; relevant block may propose reusable lessons | All blocks during learning/consolidation |
| `Lessons Learned/DOCUMENT_CREATION_ERROR_LOG.md` | Document Work Pools + Workflow Creation | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool, Document Dispatch |
| `Lessons Learned/PROSVIC_CIPL_VERIFIED_CHECKLIST.md` | Document Work Pools + Customer Rules governance | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool |
| `Lessons Learned/PROSVIC_SI_VGM_VERIFIED_CHECKLIST.md` | Document Work Pools + Customer Rules governance | Workflow Creation / Master Control and Document Work Pools | Document Creation Pool, Document Checking Pool |
| `Special Cases/README.md` | Workflow Creation / Master Control | Workflow Creation / Master Control | All blocks when special-case context applies |
| `Special Cases/*.md` | Workflow Creation / Master Control + relevant block | Workflow Creation / Master Control; relevant block may propose updates | Relevant blocks only |

## Active Temporary Records

| Rule Source | Owner | Edit Authority | Primary Readers |
| --- | --- | --- | --- |
| `outputs/pending_updates.md` | Active status board | Workflow Creation / Master Control, Automation Monitoring, Document Dispatch | Blocks that need current active status |
| `outputs/pending_archive/YYYY-MM.md` | Historical pending archive | Workflow Creation / Master Control, Automation Monitoring, Document Dispatch | Review/trace-back only |

## Maintenance Rule

When adding a new durable rule file:

1. Check whether an existing rule file can be updated instead.
2. Assign one owner and edit authority.
3. Add it to this map.
4. Add it to `SOP Library/README.md` or the relevant folder README when appropriate.
5. Notify affected blocks if the new rule changes how they decide, report, or execute work.

## Update History

- 2026-06-27: Created ownership map after user approved assigning existing rules to work pools and blocks without moving rule content.
