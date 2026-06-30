# Block Information Registry

This public example shows the registry pattern used to route missing information to the correct owner block.

| Information Need | Owner Block | Example Source | Missing-Info Behavior |
|---|---|---|---|
| Active shipments | Automation Monitoring | `examples/demo-workflow/monitor-summary.json` | Ask Automation Monitoring to refresh the summary. |
| Calendar events | Automation Monitoring | `examples/demo-workflow/calendar-events.json` | Do not infer from free text. |
| Important mail | Mail Handling | `examples/demo-emails/mail-index.json` | Ask Mail Handling to refresh the index. |
| Task status | Document Dispatch | `examples/demo-workflow/tasks.json` | Ask Document Dispatch for the latest handoff packet. |
| Draft status | Document Creation | handoff packet | Do not treat draft as final output. |
| Checking result | Document Checking | error card / checking handoff | Checking pass is not external sending authorization. |
| Manual action request | Northstar Control Panel | local queue API | Request is not execution. |
