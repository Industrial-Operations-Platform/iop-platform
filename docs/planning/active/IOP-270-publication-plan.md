# IOP-270 — Owner-approved develop publication

Status: In progress. The owner explicitly authorized merging and pushing the story
and develop to origin, leaving the primary checkout clean on develop, and not
waiting for GitHub Actions on 2026-12-08.
Branch: `fix/IOP-270-linked-component-names`; implementation commits `ece58b6`
and `0a7c6d6`. [Item](../items/IOP-270-linked-component-names.md).

## Steps and validation

1. Verify clean checkouts, fetch origin and inspect develop/story ancestry.
2. Commit this authorization on the story and normally merge it into develop.
   Preserve other branches/worktrees. Verify the integrated application tree matches
   the tested story; rerun relevant checks only if integration changes code.
3. Atomically push both refs to origin and independently read back their server
   heads. Record publication evidence, synchronize item/backlog and implementation
   status, and archive this publication plan on the story. Merge/push that closure
   under the same authorization. Leave the primary checkout clean on develop with
   zero divergence from origin/develop.

Expected files: this publication record, IOP-270 item/backlog and implementation
plans. Check documentation links/statuses, whitespace and bounded secret hygiene.
No application change is planned. No stage/master promotion, branch deletion,
history rewrite, private-data edits or manual deployment is authorized. Do not poll
or claim GitHub Actions/automatic delivery success. Keep the implementation item
and draft-registration plan open for their pending real PostgreSQL evidence.

## Initial evidence

The primary story checkout is clean. Local develop and origin/develop are both
`9fb47c6`; the story adds only the two reviewed implementation commits. Fetch
completed without incoming changes. Develop is available in the primary checkout;
no auxiliary worktree needs switching. Existing local validation is recorded in
the [naming plan](../completed/IOP-270-linked-component-names-plan.md) and
[draft-registration plan](IOP-270-draft-registration-plan.md).
