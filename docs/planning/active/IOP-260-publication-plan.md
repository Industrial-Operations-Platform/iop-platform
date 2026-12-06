# IOP-260 — Owner-approved publication

Status: In progress. Authorized on 2026-12-07 by the owner's affirmative response
to merging the story into develop and pushing both branches to origin.
Story branch: `feature/IOP-260-sensor-metric-highlights`; implementation `29cbd77`.
[Item](../items/IOP-260-sensor-metric-highlights.md) ·
[Validation](../completed/IOP-260-sensor-metric-highlights-plan.md).

## Steps and validation

1. Verify a clean checkout and fetch origin. Local and remote develop both resolve
   to `ff19ac3`; there are no incoming changes. Preserve existing worktrees and
   review branches. The current story extends that exact develop head.
2. Commit this authorization and update publication status on the story. Merge
   into develop with an ordinary merge; verify the integrated application tree
   matches the validated story. Reuse the 541 web tests, build, TypeScript and
   10 browser scenarios when integration changes no application files.
3. Atomically push the explicit story and develop refs to origin. Read remote
   heads back and verify exact commits and ancestry. Preserve concurrent remote
   changes through ordinary integration if encountered; never force push.
4. Record actual publication evidence, update item/backlog and implementation
   evidence, archive this plan and commit on the story. Merge/push that documentation
   closure under the same approval, verify clean synchronized refs and leave the
   primary checkout on develop.

Expected files: this plan, IOP-260 item/implementation evidence and backlog only.
Check relative documentation links, mirrored statuses, whitespace and commit scope.
No application changes, branch deletion, history rewrite, stage/master promotion,
manual deployment or installed/private data changes are included.
