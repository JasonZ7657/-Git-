# Knowledge Base

Permanent knowledge database for the Thai documentation workflow.

## Principle

The project follows Long-term Knowledge First.

- Chat history is cache.
- Knowledge Base and its linked libraries are the database for reusable knowledge.
- Project rules should preserve knowledge, not history.
- Only content that is reusable and likely valuable six months later should enter permanent libraries.

Before adding knowledge, ask:

```text
Will this still be useful six months from now?
```

If no, keep it in the current chat, working record, shipment folder, or archive. Do not turn it into a permanent rule.

Do not store these as long-term rules:

- one shipment's concrete data
- one-time customer requests
- completed order information
- temporary mail content
- debugging process or error logs
- reasoning notes
- expired information
- context unrelated to future work

## Related Libraries

- `SOP Library/`: standard operating procedures.
- `Customer Rules/`: customer-specific rules.
- `Templates/`: verified templates.
- `Lessons Learned/`: weekly and monthly lessons.
- `Special Cases/`: abnormal or special shipment cases.

## Master Control Rule

Workflow Creation is the Master Control center. Its role is to manage knowledge, standards, and operating efficiency. Concrete execution should be routed to the matching workspace.

No important reusable knowledge should remain only in a chat. One-time history should not be promoted into permanent rules.

## Weekly Knowledge Consolidation

Each week, review work from all active workspaces and extract only long-term reusable knowledge:

- new rules
- new workflows
- lessons learned
- best practices
- special cases

During weekly consolidation:

- delete or reject one-time content
- remove duplicate, conflicting, or expired rules
- merge related rules into existing files
- keep a single source of truth for each topic
- avoid creating a new rule if an existing rule can be updated

## Monthly Archive

On the 1st day of each month, perform a full archive after checking knowledge completeness.

Do not archive or clean chat history until required knowledge has been moved to the permanent libraries.
