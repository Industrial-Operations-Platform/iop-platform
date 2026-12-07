# IOP-269 — Owner-approved develop publication

Status: Completed Git publication on 2026-12-07. The owner explicitly authorized publishing the completed
correction, updating origin and leaving the primary checkout on current develop
on 2026-12-07. Do not wait for GitHub Actions or hosted delivery results.
Branch: `fix/IOP-269-locator-source-links`; implementation `2f78760`.
[Item](../items/IOP-269-locator-source-links.md) ·
[Implementation evidence](../completed/IOP-269-locator-source-links-plan.md).

## Steps and validation

1. Fetch origin and verify clean story/develop checkouts and remote ancestry.
   Develop is currently checked out in the retained IOP-268 publication worktree.
   If clean, detach that auxiliary worktree at its existing commit to allow the
   requested primary checkout on develop; preserve its files and directory.
2. Commit this authorization on the story, switch the primary checkout to develop
   and normally merge the story. Preserve the already owner-integrated IOP-268
   changes. Resolve only integration conflicts and verify relevant combined
   behavior/build when application changes overlap; do not rebase or rewrite history.
3. Atomically push the story and develop to origin and independently read back
   their server heads. Record results, synchronize the IOP-269 item/backlog and
   implementation status, archive this plan and commit closure on the story.
   Merge/push the closure under the same authorization, leaving the primary
   checkout clean on develop with zero divergence from origin/develop.

Expected files: this plan, IOP-269 item/backlog and implementation evidence;
application files only if the authorized merge requires integration fixes.
Check changed documentation links/status, whitespace and bounded secret hygiene.
No stage/master promotion, force pushes, history rewrites, branch/worktree deletion,
manual deployment or additional private-data edits are authorized. Do not poll or
claim successful GitHub Actions/automatic delivery results.

Fetch verified local/remote develop at `f101c23`, including the separately
owner-approved IOP-268 publication. Both working trees are clean before this
publication plan. IOP-268 and IOP-269 share operator documentation/backlog, while
their application changes are complementary (placement validation and source-link
selection). Run the integrated web suite/build and relevant API/architecture checks
after merging; IOP-268's pending disposable PostgreSQL validation remains its own
open criterion and is not claimed complete by this publication.

## Verified publication and closure

- The clean IOP-268 auxiliary worktree was detached at `f101c23` without deleting
  files or its directory. The primary checkout moved to develop. Authorization
  commit `841bf20` retains implementation `2f78760`; merge `42ee535` integrates it
  into develop. The only conflict was the backlog index; retaining both story rows
  preserves IOP-268's published/pending-PostgreSQL status and IOP-269's own status.
- All 18 application/test files from the IOP-268 increment and all 12 from IOP-269
  match their reviewed source revisions in the merge. There is no application-file
  overlap or additional integration code. The operator guide includes both changes.
- Integrated `npm.cmd test --workspace @iop/web` passed 82 suites / 594 tests.
  Web and API production builds passed, including the four design guards.
  The API run passed 636 of 637 tests; one compiled-startup read coincided with
  regeneration of `dist`. With the build complete, all five startup tests passed
  on a focused rerun; no application fix was needed. Together the runs verify
  all 637 API tests. IOP-268's disposable PostgreSQL criterion remains open.
- Atomic push succeeded. Independent server-head readback confirmed develop
  `42ee535f2c11ed2b32843df474d2e8677e4a797f` and story
  `841bf207bac13f625f01f59a2b362e465072581e`, both tracking origin. No GitHub Actions
  or automatic delivery status was requested or claimed successful.
- This documentation closure synchronizes item/backlog and implementation status,
  archives the publication plan and links the completed evidence. Commit it on the
  story, normally merge and publish both refs under the same approval, then verify
  the final server heads, zero divergence and a clean primary develop checkout.
  Reuse the integrated validation because this closure changes only documentation.
  All 280 relative links in the four closure documents resolve; statuses agree,
  whitespace is clean and bounded secret hygiene has no findings. Preserve every
  other review branch and worktree.
