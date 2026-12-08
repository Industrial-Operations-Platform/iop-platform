# IOP-273 CI correction publication

Status: In progress. Owner explicitly approved publication on 2026-12-08.
Branch: `fix/IOP-273-ci-navigation`, correction commit `7c87215`.

## Scope and validation

1. Verify the clean story and refreshed origin refs; develop starts synchronized
   at `af82373`. Preserve unrelated work and all existing branches.
2. Record approval in the item/backlog and correction record. Commit on the story,
   merge normally into develop and atomically push both refs to origin.
3. Verify remote heads directly; record evidence, archive this plan and close
   IOP-273. Commit/publish the closure using the same approval.
4. Finish clean on develop with local/origin heads equal and zero divergence.

Files: this plan, the [item](../items/IOP-273-locator-continuity.md), backlog and
[correction record](../completed/IOP-273-ci-navigation-plan.md). Documentation only:
check links/statuses/whitespace; the validated 53-test Locator suite needs no repeat.
Do not wait for GitHub Actions or delivery, claim their success, modify runtime
code or installed data, promote stage/master, force-push or delete branches.
