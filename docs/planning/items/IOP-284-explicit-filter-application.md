# IOP-284 — Apply analytical filter drafts without waiting for previews

Status: Completed; included in the owner-approved develop/origin publication. Requested by the owner on 2026-12-11 after month edits
triggered loading and disabled Apply before the complete criteria were ready.

## Scope and acceptance

- [x] Month edits remain local until Apply; retain all other draft criteria.
- [x] Compatible dimension suggestions may refresh independently, but never block
  Apply. Validate and complete unique ancestors when Apply is requested; preserve
  drafts on failure and ignore obsolete responses.
- [x] Preserve downward cascade, empty-month protection, explicit reset and exact
  multi-equipment selections. Verify component and browser behavior.

Reuses [IOP-237](IOP-237-preserve-month-filters.md),
[IOP-241](IOP-241-scalable-month-picker.md), Accepted
[ADR-0023](../../architecture/adr/ADR-0023-poc-analytics-filters.md) and
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md).
No API, persistence or architectural boundary change.

[Execution plan](../completed/IOP-284-explicit-filter-application-plan.md).

Publication approved by the owner on 2026-12-11; see the [stack publication record](../completed/IOP-285-stack-publication-plan.md).
