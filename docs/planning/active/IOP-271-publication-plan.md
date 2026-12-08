# IOP-271 — Owner-approved develop publication

Status: In progress. Owner approval on 2026-12-08 authorizes merging
`fix/IOP-271-sensor-analytical-rings` into develop and pushing both refs to origin.
Leave the primary checkout clean on develop, synchronized with origin/develop;
do not wait for or poll GitHub Actions. [Item](../items/IOP-271-sensor-analytical-rings.md).

## Steps and validation

1. Verify clean work, fetch origin and inspect ancestry. Local/origin develop
   both resolve to `d732313`; the story adds only validated fix `1237923`.
2. Commit this authorization on the story; normally merge into develop. Verify
   that the integrated application tree matches the tested story. Preserve other
   worktrees and review branches; no history rewrite or stage/master promotion.
3. Atomically push the story and develop. Read back their remote Git heads without
   querying CI/delivery. Record evidence on the story, synchronize item/backlog and
   archive this plan; merge/push the documentation closure under the same approval.
4. Verify a clean primary develop checkout and zero divergence from origin/develop.

Files: this plan, item/backlog and implementation plan. Check documentation links,
IDs/statuses, whitespace and bounded secret hygiene. Existing implementation and
browser evidence remains valid unless integration changes code. No hosted data
change or manual deployment is planned. The owner's standing publication-completion
preference will be recorded separately as IOP-272, on its own story branch.
