# IOP-269 — Owner-approved develop publication

Status: In progress. The owner explicitly authorized publishing the completed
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
