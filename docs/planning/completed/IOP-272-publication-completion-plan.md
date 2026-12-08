# IOP-272 — Publication completion convention execution

Status: Completed Git publication on 2026-12-08. Authorized by the owner's explicit standing instruction on
2026-12-08, including publication of this workflow update.
Branch: `docs/IOP-272-publication-completion`, from clean develop `0bd1c89` after
the approved IOP-271 publication. [Item](../items/IOP-272-publication-completion.md).

## Steps and validation

1. Update AGENTS.md, workflow.md and Accepted ADR-0008 with the owner's explicit
   completion default. An affirmative publication approval covers the reviewed
   story/develop merge and push, documentation closure and a clean primary develop
   checkout synchronized with origin/develop, without waiting for GitHub Actions.
2. Preserve unrelated work and all existing exclusions. Later narrower owner
   instructions override the default. Direct Git-ref verification is sufficient;
   report delivery as unverified unless separately requested and verified.
3. Check relative links, consistent IDs/statuses/instructions, whitespace and
   bounded secret hygiene. Commit on this story, normally merge and atomically push
   story/develop under the explicit owner instruction. Do not poll CI/delivery.
4. Record verified publication, archive the plan on the story and merge/push that
   closure. Verify clean primary develop and zero divergence from origin/develop.

Expected files: AGENTS.md, docs/planning/workflow.md,
docs/architecture/adr/ADR-0008-story-branches.md, this item/plan and backlog.
Documentation only; existing implementation tests need no repetition.

## Local validation

AGENTS.md, workflow and ADR-0008 express the same standing default and retain
explicit publication approval and the existing exclusions. All 299 relative links
in the six changed/new documents resolve. IDs/statuses agree, `git diff --check`
passed and bounded secret hygiene found no issues. No application files changed.

## Verified publication and closure

Commit `c936822` records the standing preference. Normal merge `8da0019` integrated
it without conflicts. Atomic push succeeded; independent Git readback confirmed
develop `8da0019f950cf6705020323bc8d7aeab6c3335e8` and story
`c9368225441263554f19cffb5472e39af17aee86`, both tracking origin.
This documentation-only closure archives the plan and marks the item/backlog
complete; its final merge/push uses the same explicit instruction. Verify final
remote heads and clean synchronized develop after that push. No GitHub Actions or
automatic deployment status was polled or claimed, and no other worktree changed.
