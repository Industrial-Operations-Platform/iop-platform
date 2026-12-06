# IOP-251 — Catalog and multi-belt publication

Completed. The owner's 2026-12-06 request explicitly authorizes publishing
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

## Publication evidence

- Fetch confirmed no remote additions or divergence: develop/origin/develop both
  started at `f853df5e5dc7dfed912dff36fae2c1588ec90644`. The remote story ref
  did not exist. Authorization was committed on the story as `f8fdb02`.
- Conflict-free merge `e4d7906` integrated the validated catalog `567332d` and
  multi-belt `a91bb10` increments. The integrated Git tree matched the story tree,
  and all runtime paths matched the validated implementation exactly. Recorded
  API (62 suites/631 tests), web (16 suites/157 tests), browser, build and contract
  evidence remains applicable; no application change required another test run.
- Atomic publication succeeded. Independent server readback confirmed develop
  `e4d79064d505ce32fc9f6c400948a9dd118793b0` and story
  `f8fdb02875be72e2ceae5b804e820e9545967f2a`. Both refs track their origin branch.
- [Develop validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47678017318)
  for the integration revision is in progress at publication closure. Neither its
  completion nor automatic Railway delivery/installed data is yet confirmed.
- Item/backlog and the active parent plan now distinguish published code from
  unverified installed activation. The full container suite and installed
  migration/import verification remain open. Private import data stays ignored;
  no installed dataset or manually dispatched deployment was changed by this work.
- This documentation closure is committed on the story, merged into develop and
  published atomically under the same authorization. Check final server hashes,
  story ancestry and the clean develop tree after that final push. Stage/master,
  unrelated branches, history and review branches are preserved.
- Documentation validation resolved 275 relative links across four changed files;
  Git whitespace and indexed secret hygiene are checked before the closure commit.
