# IOP-265 — Owner-approved develop publication

Status: In progress. Explicit owner authorization on 2026-12-07: publish current
updates to remote develop and leave the primary checkout on develop; do not wait
for GitHub Actions because the owner will report errors.
Branch: `feature/IOP-265-spatial-activity-surfaces`; implementation `b2131df`.
[Item](../items/IOP-265-spatial-activity-surfaces.md) ·
[Local validation](../completed/IOP-265-spatial-activity-surfaces-plan.md).

## Steps and validation

1. Fetch origin and inspect local/remote refs and pending changes. The initial
   develop/origin/develop is `005bf82`. Preserve other review branches/worktrees.
   The pending IOP-262 publication evidence is closed independently on
   `docs/IOP-262-publication-closure`, committed as `5bd306c` and integrated into
   develop before this story; it changes documentation only.
2. Commit this authorization on the story, merge normally into develop and confirm
   the integrated application matches validated implementation `b2131df`. Reuse its
   565 web tests, 26 architecture checks, build and 53 browser scenarios when no
   application files change during integration.
3. Push develop, the IOP-265 story and the IOP-262 documentation closure branch to
   origin atomically. Read back exact remote heads and check zero divergence.
   Do not wait for or claim GitHub Actions or automatic Railway delivery success.
4. Record publication results, synchronize IOP-265 item/backlog and implementation
   evidence, archive this plan and commit on the story. Merge/push the documentation
   closure under the same authorization. Leave the primary checkout clean on
   develop, matching origin/develop. No stage/master promotion, force push,
   history rewrite, branch deletion or manual deployment is authorized.

Expected files: this plan, IOP-265 item/backlog and completed implementation plan.
Check documentation links/statuses, whitespace and changed-file secret hygiene.
Source, API, schema, mapping and installed/private data remain unchanged in this
publication slice. CI/delivery verification is explicitly delegated to the owner.
