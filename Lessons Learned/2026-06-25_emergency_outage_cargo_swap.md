# 2026-06-25 Emergency Outage And Cargo Swap Review

## Incident Summary

On 2026-06-25, TDHLCC26329 and TDHLCC26333 had an urgent cargo swap close to cut-off. During the response, the normal Document Creation pool briefly became unreliable and both Document Creation 1 and Document Creation 2 were reported as `systemError`. Workflow Creation created `Document Creation 3 - Emergency` as a fallback, then the pool recovered. The user later confirmed that Document Creation 3 should be retained as a normal overflow/backup Document Creation thread.

This created confusion around task ownership, case counts, draft versus final documents, and which block should lead urgent operations.

## Current Operating Split

- Automation Monitoring is the first-response owner for urgent operational exceptions because it has the newest shipment status and monitoring context.
- Workflow Creation, Automation Monitoring, and Document Dispatch share file-management authority, including file placement, folder organization, Output cleanup, shipment-local Archive movement, and root Archive movement for canceled shipments.
- Workflow Creation / Master Control should mainly handle workflow foundation, folder/naming/archive standards, knowledge-base maintenance, and central rule updates, but it may still execute file-management actions when needed.
- Automation Monitoring should escalate to Workflow Creation only when a file-management issue needs a new rule, folder standard, archive policy, workflow infrastructure change, or central knowledge update.

## Correct TDHLCC26329 / TDHLCC26333 Cargo Swap Facts

Do not use the earlier provisional `287/137 cases` interpretation.

### TDHLCC26329

- Uses original TDHLCC26333 cargo data after the swap.
- PO range: `4501439341` to `4501439345`.
- Cases: `116`.
- Net weight: `89.6252 MT` / `89625.20 KG`.
- Gross weight: `103638.40 KG`.
- Booking remains `BKKM74722800`.
- HBL reference: `TH26E1163`.
- MBL reference: `HDMUBKKM74722800`.
- Container, seal, and tare data stay with TDHLCC26329, not with the swapped cargo.

### TDHLCC26333

- Uses original TDHLCC26329 cargo data after the swap.
- PO list: `4501454043`, `4501454045`, `4501454046`, `4501454047`, `4501454048`.
- Cases: `84`.
- Net weight: `90.6520 MT`.
- Gross weight: `103234.60 KG`.
- Container, seal, and tare data stay with TDHLCC26333, not with the swapped cargo.

## TDHLCC26329 Current File State

The TDHLCC26329 Output folder was cleaned after the emergency. Current files left in `Output` are:

- `SI TDHLCC26329 cargo swap final.xlsx`
- `VGM TDHLCC26329 cargo swap final.xlsx`
- `CIPL TDHLCC26329.xls`
- `ISF TDHLCC26329.xls`

Old drafts, check files, logs, and the old `Output/待检查` folder were moved to:

```text
Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/Archive/output_cleanup_20260625_163621
```

Important note: SI/VGM have cargo-swap final files. CIPL/ISF are the current files in Output, but if the cargo swap affects their content, they still need separate document checking or rework confirmation.

## PDF Checking Status

The user provided:

```text
C:/Users/Administrator/Desktop/QIQH200000154 TDHLCC26329.pdf
```

Workflow Creation placed it into during the incident response. Under the updated rule, future attachment placement should normally be handled by Automation Monitoring:

```text
Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/Input/QIQH200000154 TDHLCC26329.pdf
```

Document Checking 2 was assigned to review it against the latest TDHLCC26329 cargo swap basis.

## Lessons

- Do not let emergency business handling default to Workflow Creation. Use Automation Monitoring as the operational emergency entry point.
- If normal execution blocks are down, create a clearly named fallback and record it centrally. If the user retains the fallback as a permanent lane, immediately add it to the shared pool rules and make it use the same knowledge base.
- Keep drafts in `Output/待检查`; Automation Monitoring should move obsolete drafts and logs to the shipment-local `Archive` once final files exist.
- Never leave conflicting case counts unresolved in multiple places. Once the user confirms the final value, update local notes, central records, and draft files.
- Do not use mail-client cache paths as stable working files. If possible, copy attachments into the shipment `Input` folder before assigning review.
