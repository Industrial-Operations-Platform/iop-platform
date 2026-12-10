# IOP-280 — Stacked branches for feature batches

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-10): when several features are requested together, implement
them on successive story branches, each based on the previous one, and publish
the cumulative result once at the end while retaining per-feature history.

## Acceptance

- Synchronize AGENTS.md, the shared workflow and Accepted ADR-0008 with this
  explicit owner decision: one branch per story, first from develop, successive
  branches from the preceding validated story head.
- Retain per-story items, plans, commits and reviewable incremental diffs. Publish
  the stack branches and the final cumulative develop head in one final push,
  subject to the existing publication approval convention.
- Preserve authorization boundaries for unrelated prerequisites, history rewrites,
  stage/master promotion and branch deletion. Check links and consistency.

Decision: [ADR-0008](../../architecture/adr/ADR-0008-story-branches.md).

[Execution evidence](../completed/IOP-280-stacked-feature-batches-plan.md).
[Approved publication](../completed/IOP-280-publication-plan.md).
