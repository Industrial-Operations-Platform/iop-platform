# IOP-261 — Owner-approved develop publication

Status: In progress. Owner authorization: 2026-12-07, explicitly requesting remote
develop publication and a clean, updated working tree.
Branch: `feature/IOP-261-transparent-metric-crowns`; validated implementation `bab1b0a`.
[Item](../items/IOP-261-transparent-metric-crowns.md) ·
[Local validation](../completed/IOP-261-transparent-metric-crowns-plan.md).

## Steps and validation

1. Fetch origin and verify a clean checkout. Local/remote develop both start at
   `2d463f6`, the story's exact base. Preserve existing worktrees and review branches.
2. Commit the publication authorization on the story, merge normally into develop
   and verify the resulting application/tree matches the validated story. Reuse
   recorded 553 web tests, build/typecheck and 47 relevant browser scenarios when
   integration changes no application files.
3. Push the story and develop atomically to origin, then verify the server refs.
   Observe the exact runtime revision's full GitHub validation and existing automatic
   Railway delivery. A documentation-only green run is not full validation evidence.
   Correct any relevant failure within this authorized story before closure.
4. Record actual results in this plan, item/backlog and implementation evidence;
   archive this plan, commit the documentation closure on the story and merge/push
   both refs under the same authorization. Verify exact remote heads, zero divergence
   and a clean primary checkout on develop.

Expected files: this plan and IOP-261 item, backlog and implementation evidence.
Check links/statuses, whitespace and changed-file secret hygiene. No stage/master
promotion, history rewrite, force push, review-branch deletion, manual deployment or
installed/private data changes are included.
