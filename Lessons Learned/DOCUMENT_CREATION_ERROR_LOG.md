# Document Creation Error Log

## Purpose

Use this file to record reusable document-creation defects that can improve future work.

Do not use this file as a shipment history archive. One-time shipment facts should stay in shipment records or `outputs/pending_updates.md`.

## When To Add An Entry

Add an entry when:

- the same error type appears more than once
- a document becomes unusable because of the error
- the error reveals a missing SOP, customer rule, template rule, or checklist item
- the fix will still help future work six months later

Do not add one-time data-only corrections that are not reusable.

## Error Entry Template

```text
Date:
Customer:
Document type:
Error type:
What went wrong:
Why it happened:
Correct handling:
Rule or SOP updated:
Affected active tasks notified:
```

## Learning Rule

Document Dispatch should include relevant reusable error reminders in future task packets before assigning similar document creation work.

Workflow Creation should update the single source of truth when an error reveals a missing or weak rule:

- global workflow rule -> `WORKFLOW_GUIDANCE.md`
- process rule -> `SOP Library/`
- customer-specific rule -> `Customer Rules/<Customer>.md`
- template issue -> `Templates/<Customer>/`
- special reusable exception -> `Special Cases/`

## Entries

### 2026-06-26 - Prosvic CIPL Extra PL Sheet Construction

Date: 2026-06-26
Customer: Prosvic
Document type: CIPL
Error type: Template compliance / extra PL sheet construction
What went wrong: Extra PL sheet structure and styles did not clearly preserve the active CIPL template.
Why it happened: The extra PL sheet was reconstructed or copied from a modified draft instead of duplicated from the active master template.
Correct handling: Current Prosvic work should use the active CIPL template registered in `Templates/Prosvic/README.md`. If extra PL sheets are needed, use the active `.xlsx` template's existing PL sheets or copy a PL sheet from the active `.xlsx` template while preserving formatting. Do not manually reconstruct PL sheets or copy from a modified draft.
Rule or SOP updated: `Customer Rules/Prosvic.md`, `SOP Library/CIPL_PROCESS.md`, `Templates/Prosvic/README.md`, `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`.
Affected active tasks notified: Document Dispatch, Document Creation Pool, Document Checking Pool.

### 2026-06-26 - Prosvic Native XLS Template Fidelity Blocker

Date: 2026-06-26
Customer: Prosvic
Document type: CIPL / VGM
Error type: Native `.xls` template fidelity blocker
What went wrong: CIPL first required native PL sheet expansion, then still showed visible active-template style drift after using the user-maintained built-in PL fallback. VGM also continued to show active-template fill/style drift after active-template rework and correct data.
Why it happened: The previous non-native `.xls` production path could not reliably preserve the active template's sheet copy, fills, styles, merged ranges, workbook structure, and print settings.
Correct handling: This blocker is superseded for current Prosvic work because the user replaced active CIPL/VGM templates with verified `.xlsx` templates. Document Creation may retry using the active CIPL/VGM templates registered in `Templates/Prosvic/README.md`; Document Checking should use those registered `.xlsx` files as the baseline.
Rule or SOP updated: `SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md`, `WORKFLOW_GUIDANCE.md`, `SOP Library/CIPL_PROCESS.md`, `SOP Library/VGM_PROCESS.md`, `SOP Library/DOCUMENT_CREATION_QUALITY_GATE.md`, `SOP Library/DOCUMENT_CHECKING_PROCESS.md`, `Templates/Prosvic/README.md`, `Customer Rules/Prosvic.md`.
Affected active tasks notified: Document Dispatch, Document Creation Pool, Document Checking Pool.

### 2026-06-26 - Prosvic SI Container Seal Field

Date: 2026-06-26
Customer: Prosvic
Document type: SI
Error type: Incorrect assumption about container/seal display
What went wrong: The earlier rule treated source-backed container/seal pairs as always mandatory for SI when the template has a visible Container / Seal field.
Why it happened: The workflow assumed data availability should override the user/template display requirement.
Correct handling: For Prosvic SI, follow the active template, customer rule, and user-confirmed display requirement. Keep `Container / Seal No. :-` blank when that is the required display, even if a container/seal source file exists. Fill all pairs in source order only when the user/customer/task requires SI container/seal data.
Rule or SOP updated: `Customer Rules/Prosvic.md`, `SOP Library/SI_PROCESS.md`, `Templates/Prosvic/README.md`.
Affected active tasks notified: Document Dispatch, Document Creation Pool, Document Checking Pool.

### 2026-06-26 - Prosvic VGM Extra Red Fill

Date: 2026-06-26
Customer: Prosvic
Document type: VGM
Error type: Template formatting drift
What went wrong: VGM draft contained red fill or formatting not present in the active document-specific VGM template.
Why it happened: Formatting from an old comprehensive template, previous final, or modified draft leaked into the new VGM draft.
Correct handling: Restore formatting from the active VGM template registered in `Templates/Prosvic/README.md`; do not retain red fills, headers, or table formatting unless the active template contains the same formatting.
Rule or SOP updated: `Customer Rules/Prosvic.md`, `SOP Library/VGM_PROCESS.md`, `Templates/Prosvic/README.md`.
Affected active tasks notified: Document Dispatch, Document Creation Pool, Document Checking Pool.

### 2026-06-26 - Prosvic ISF Source Authority Blocker

Date: 2026-06-26
Customer: Prosvic
Document type: ISF
Error type: Missing key source authority
What went wrong: ISF creation was attempted or considered without all required source-backed bill and schedule fields.
Why it happened: The ISF blocker was not explicit enough for missing MBL, HBL, SCAC, ETD, and ETA.
Correct handling: Do not create an ISF draft without source authority for MBL, HBL, SCAC, ETD, and ETA. If any are missing or unsupported, mark ISF as blocked and request the missing source or user confirmation.
Rule or SOP updated: `Customer Rules/Prosvic.md`, `SOP Library/ISF_PROCESS.md`, `Templates/Prosvic/README.md`.
Affected active tasks notified: Document Dispatch, Document Creation Pool, Document Checking Pool.
