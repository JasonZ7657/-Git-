# SOP Library

Stores standard operating procedures for the Thai documentation workflow.

`WORKFLOW_GUIDANCE.md` remains the higher-level global rule source. This README is an index only; individual SOP files contain the executable process details.

## Existing SOP Files

These files currently exist and may be read directly when their topic applies:

- `../MASTER_CONTROL_MIGRATION_PACKET.md`: startup packet for rebuilding Master Control and all workflow blocks after project migration or new Codex project creation.
- `PROJECT_SOP_VISUAL.md`: visual map of the full project SOP, including architecture, shipment routing, document triggers, notification levels, and knowledge consolidation.
- `RULE_OWNERSHIP_MAP.md`: ownership and edit-authority map for global rules, work-pool rules, block rules, and specialized libraries.
- `RULE_CHANGE_MANAGEMENT_PROCESS.md`: rule replacement process requiring old-vs-new comparison, user confirmation, and superseded cleanup before meaning-changing rule or operating-position replacements.
- `WORK_POOL_PROCESS.md`: shared rule layer for work pools, including edit authority, shared-brain behavior, and pool handoff expectations.
- `DOCUMENT_WORK_POOL_PROCESS.md`: document-work-pool rule layer shared by Document Creation Pool and Document Checking Pool, separate from mail-pool rules.
- `DOCUMENT_CREATION_POOL.md`: pool-level rule entry for `单据制作1/2/3`.
- `DOCUMENT_CHECKING_POOL.md`: pool-level rule entry for `单据核对1/2`.
- `MAIL_POOL_PROCESS.md`: pool-level rule entry for Mail Handling and mail scanning/indexing automation.
- `AUTOMATION_MONITORING_PROCESS.md`: block-level rule entry for Automation Monitoring ownership and escalation boundaries.
- `LEDGER_PROCESS.md`: block-level rule entry for Ledger Management / 台账整理.
- `DOCUMENT_DISPATCH_PROCESS.md`: routing and tracking process for Document Dispatch, including task packets, creation/checking pool assignment, final Output authority, and pool sync.
- `DOCUMENT_TASK_HANDOFF_TEMPLATES.md`: short copy-ready templates for dispatch task packets, creation handoff packages, and checking handoff packages.
- `DOCUMENT_CREATION_QUALITY_GATE.md`: required quality gate for template-based drafting, creation self-check, checking error cards, and reusable defect learning.
- `DOCUMENT_CHECKING_PROCESS.md`: required checking workflow; Document Checking must verify template compliance against the active customer/document-type template before checking shipment data.
- `BL_DRAFT_CHECKING_PROCESS.md`: BL draft/original/release-status checking SOP, including status-first review, field comparison, low-confidence stops, and handoff requirements.
- `CIPL_PROCESS.md`: CIPL creation process and Prosvic CIPL checklist rules.
- `SI_PROCESS.md`: SI process, including Prosvic SI Container/Seal and CBM handling.
- `VGM_PROCESS.md`: VGM process, including Prosvic VGM template, source, tare, and port spelling rules.
- `ISF_PROCESS.md`: ISF process and source-authority blocker for MBL, HBL, SCAC, ETD, and ETA.
- `EXPORT_DECLARATION_PROCESS.md`: export declaration checking process and scope rules.
- `FOB_SHIPMENT_MONITORING_PROCESS.md`: FOB shipment monitoring SOP, including file-vs-action closure, source-change rework/resend control, and cross-block handoffs.
- `KINGDEE_ETD_PROCESS.md`: Kingdee ETD folder organization process.
- `MAIL_COMMUNICATION_PROCESS.md`: mail communication process and read-only/default confirmation boundaries.
- `CONSULTING_PROCESS.md`: consulting answer format, routing boundaries, and low-confidence advice process.
- `NATIVE_XLS_TEMPLATE_PROCESS.md`: required process for legacy `.xls` templates when exact sheet copy, formatting, fills, merged cells, or print settings must be preserved.

## Planned / Missing SOPs

These topics are recognized but do not currently have a dedicated SOP file under `SOP Library/`. Do not assume a standalone SOP exists until Workflow Creation creates one.

- General ledger update process: partially covered by `KINGDEE_ETD_PROCESS.md`; create a separate ledger SOP only when the user confirms a reusable ledger workflow beyond Kingdee ETD folders.

## Document Checking Scope Update

Document Checking includes not only CIPL, SI, VGM, and ISF drafts, but also export declarations and BL drafts when the user or Master Control asks for review.

For export declarations and BL drafts, compare the document against the current shipment baseline from central records and official shipment files. If a field is not shown in that document type, mark it as not present rather than treating it as an error. Use `EXPORT_DECLARATION_PROCESS.md` and `BL_DRAFT_CHECKING_PROCESS.md` for the detailed checks.

## SOP File Format

Each SOP should include:

- purpose
- trigger condition
- required inputs
- output files
- responsible workspace
- step-by-step process
- checking points
- low-confidence handling
- handoff target
- update history
