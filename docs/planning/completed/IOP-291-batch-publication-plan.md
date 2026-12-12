# IOP-290 / IOP-291 — Approved batch publication

Status: Completed publication preparation.
Owner approved the complete publication on 2026-12-12.
Closure branch: `fix/IOP-291-sphere-floor-clipping` at `82d5548`, stacked on
`fix/IOP-290-front-view-selection` at `f50b57d`. Develop and origin/develop
were fetched and verified at `409de9b`.
[Camera item](../items/IOP-290-front-view-selection.md) ·
[Sphere item](../items/IOP-291-sphere-floor-clipping.md).

## Steps and validation

1. Update the two items, execution records and backlog to record the owner's
   publication approval. Keep closure changes documentation-only; verify relative
   links, statuses and whitespace. Reuse the validated implementation's 707 web,
   660 API and six real WebGL browser tests plus build/type/design checks.
2. Commit closure on the final story branch. Preserve the first story head for
   individual review. Merge the final cumulative head into develop without
   rewriting history, then push both named story branches and develop to origin
   together with `--atomic`.
3. Compare all three published heads directly with local refs and finish clean
   on develop, synchronized with origin/develop. Do not poll Actions or hosted
   delivery; publication alone does not establish their success.

## Evidence

The fetched integration base matches the stack base; there is no remote advance
or unrelated work to reconcile. Publication contains the validated implementation
commits `f50b57d` and `82d5548` plus documentation closure on the final story head.
The closure changes only Markdown; links, IDs/statuses and whitespace are checked
before committing. The session reports the final merge hash and direct comparison
of the three remote heads. Actions and hosted delivery remain outside this record.
