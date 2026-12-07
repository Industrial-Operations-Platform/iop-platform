# IOP-263 — Owner-approved develop publication

Status: Completed on 2026-12-07; remote runtime validation remains in progress.
On 2026-12-07 the owner approved merging
`feature/IOP-263-locator-asset-registration` into develop, pushing both branches to
origin and leaving the primary checkout on develop.
[Item](../items/IOP-263-locator-asset-registration.md) ·
[Validated implementation](../completed/IOP-263-locator-asset-registration-plan.md),
commit `31d984a`.

## Steps and validation

1. Verify the story worktree, fetch origin and compare remote develop with the
   validated base `ca81663`. Preserve the primary checkout's unrelated uncommitted
   IOP-262 publication-plan edit and all existing worktrees/review branches.
2. Commit this authorization on the story. Switch the primary checkout to develop,
   merge the story normally and verify the integrated application matches the
   validated implementation. Reuse its 632 API, 561 web and four browser tests if
   integration changes no application files.
3. Push the story and develop atomically to origin. Read the server refs back and
   inspect any available CI status for the exact integrated runtime revision.
   Record pending checks explicitly; no manual deployment or private data writes.
4. Record publication evidence, synchronize the item/backlog, archive this plan
   and publish its documentation closure under the same approval. Verify both
   remote heads and zero divergence. Leave the primary checkout on develop with
   the unrelated IOP-262 edit intact.

Expected files: this plan, IOP-263 item/backlog and implementation evidence. Check
local links, IDs/statuses, whitespace and changed-file secrets before commits.
No stage/master promotion, force push, history rewrite or branch deletion.

## Verified publication

- Fetch confirmed local/remote develop at the validated base `ca81663`, with no
  divergence. Authorization commit `ef52ed0` preserves implementation `31d984a`.
- Conflict-free merge `65bd8f6` integrates the story into develop. Committed tree
  comparison with the story and application comparison with `31d984a` both pass;
  no repeated application test run is needed for this unchanged integration.
- Atomic publication succeeded. Independent server-ref readback confirmed develop
  `65bd8f69103e984e5724226db79d88986109dc79` and story
  `ef52ed0508db621b2a628430b1178dfb7e8e4f45`. Both branches track origin.
- [Runtime validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47815288943)
  is in progress for the exact integrated runtime revision. Change classification
  passed; full platform validation and automatic Railway delivery are not yet
  verified. No manual deployment was requested or performed.
- Publication records are synchronized and archived. The documentation-only
  closure uses the same approved merge/push sequence, followed by exact remote-head
  and divergence verification. The primary checkout stays on develop; the sole
  unrelated uncommitted IOP-262 publication-plan edit remains intact.
