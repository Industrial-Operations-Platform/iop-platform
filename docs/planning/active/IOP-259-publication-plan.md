# IOP-259 — Remote publication

Status: In progress. The owner explicitly authorized publishing the completed
work to remote develop on 2026-12-06, noting another thread is running.
Story branch: `fix/IOP-259-spatial-layout-filters`.
[Item](../items/IOP-259-spatial-layout-filters.md) ·
[Implementation evidence](../completed/IOP-259-spatial-layout-filters-plan.md).

## Steps and validation

1. Preserve the clean primary story checkout and the other thread's
   `fix/IOP-251-railway-delivery` worktree. Use a separate temporary develop
   worktree for integration; do not change or remove either existing worktree.
2. Fetch origin and preserve its ordinary history. Initial local/remote develop
   both resolve to `6624438`, including the other thread's IOP-251 delivery fixes;
   the validated IOP-259 implementation is `86a0b4f`.
3. Commit authorization on the story, merge it into current develop without
   rewriting history, and check that the integrated web tree exactly matches the
   tested story while unrelated develop changes remain intact. Reuse the recorded
   540 web tests, 8 browser scenarios and build when no application resolution
   changes those files. Validate any conflicts or interacting changes separately.
4. Push the story and develop explicitly and atomically to origin. Read server
   refs back, check exact heads and IOP-259 ancestry. If another thread advances
   origin/develop, fetch and preserve it through an ordinary merge before retrying.
5. Record actual evidence, synchronize item/backlog and archive this plan in a
   documentation commit on the story, then merge/publish that closure under the
   same authorization. Leave existing checkouts and review branches intact.

Approval covers this story and develop on origin. No force push, history rewrite,
branch deletion, stage/master promotion, private data import or manual deployment.
