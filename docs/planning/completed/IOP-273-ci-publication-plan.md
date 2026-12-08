# IOP-273 CI correction publication

Status: Completed Git publication on 2026-12-08.
Owner explicitly approved publication on 2026-12-08.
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

## Verified result and closure

Correction `7c87215` and approval documentation `38e02f4` were normally merged into
develop as `94e7d9c`, without conflicts. Atomic push succeeded. Independent remote
readback verified these exact Git heads:

- develop: `94e7d9c4a75508a448f5ec8ea3eaca2f55a39db9`.
- fix/IOP-273-ci-navigation: `38e02f42bd3b8172a9fb775dac38a4963e330cb1`.

The checkout was clean before this closure. All 286 publication-document links
resolve and whitespace checks pass. Archive this record, mark the item/backlog
complete and publish this documentation closure through the same approved normal
develop merge. Verify final refs and clean synchronized develop afterward.

The correction's full 53-test browser suite and existing PostgreSQL CI evidence
complete the requested validation. No new GitHub Actions/deployment result was
awaited, polled or claimed. Existing private logs/data and other story branches
remain unchanged. Publication does not establish automatic delivery success.
