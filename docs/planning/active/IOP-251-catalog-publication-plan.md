# IOP-251 — Catalog and multi-belt publication

In progress. The owner's 2026-12-06 request explicitly authorizes publishing
`feature/IOP-251-component-type-catalog`, merging it into `develop` and updating
both branches on `origin`, leaving a clean working tree.
Continue the existing story branch at validated `a91bb10`; its develop base is
`f853df5`. [Permanent context](../items/IOP-251-locator-component-categories.md).

## Steps and validation

1. Fetch origin and compare ancestry. Preserve remote additions through ordinary
   merges; do not rebase, force push, delete branches or promote stage/master.
2. Commit this authorization on the story, merge into develop, check final trees
   and push both explicit refs atomically to origin. Read server refs back and
   verify ancestry and equality with local heads.
3. Record actual publication evidence on the story, synchronize item/backlog and
   parent plan, archive this plan and commit the documentation closure. Merge and
   publish the evidence under the same authorization; finish on clean develop.

Initial fetch confirmed develop and origin/develop both at `f853df5`, with no
divergence and no existing remote catalog branch. The working tree is clean.
Reuse recorded API, browser, build and contract evidence if integration changes
no application files; validate any conflict resolution or interacting changes.

This publishes repository changes only. Private catalog imports and installed
data remain separate; observe existing automated CI without manually dispatching
deployment. Parent IOP-251 stays In progress for full container validation and
installed migration/import verification.
