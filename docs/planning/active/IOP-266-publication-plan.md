# IOP-266 — Owner-approved develop publication

Status: In progress. Explicit owner authorization on 2026-12-07: integrate the
story into develop, publish both refs to origin and leave a clean, synchronized
primary checkout on develop. Do not wait for GitHub Actions or delivery processes.
Branch: `feature/IOP-266-3d-navigation-surface`; implementation `44bd8f5`.
[Item](../items/IOP-266-3d-navigation-surface.md) ·
[Local validation](../completed/IOP-266-3d-navigation-surface-plan.md).

## Steps and validation

1. Fetch origin and check the clean story checkout. Develop and origin/develop
   both start at `7f29c3f`, the exact story base. Preserve other branches/worktrees.
2. Commit this authorization on the story, merge normally into develop and verify
   that application files match validated implementation `44bd8f5`. Reuse the
   recorded 576 web tests, 26 architecture checks, build and 53 browser scenarios
   when integration changes no application files.
3. Push the story and develop atomically to origin and independently read back
   the server heads. Record the results, synchronize item/backlog, archive this
   plan and commit the documentation closure on the story. Merge/push both refs
   under the same authorization; leave develop clean with zero remote divergence.

Expected files: this plan, IOP-266 item/backlog and implementation evidence.
Check links/statuses, whitespace and changed-file secret hygiene. No CI/delivery
polling or success claim, manual deployment, stage/master promotion, force push,
history rewrite, branch deletion or installed/private data changes.
