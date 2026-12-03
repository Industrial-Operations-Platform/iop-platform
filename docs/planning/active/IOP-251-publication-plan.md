# IOP-251 — Approved integration and publication

In progress. The owner's 2026-12-03 request to update develop and origin remotely
approves the preceding publication question: merge
`feature/IOP-251-locator-component-categories` into develop and push both refs to
origin under Accepted ADR-0008. Preserve unrelated remote work and review branches.

[Permanent context](../items/IOP-251-locator-component-categories.md),
[category evidence](IOP-251-locator-component-categories-plan.md) and
[foldable-tool evidence](../completed/IOP-251-foldable-tools-plan.md).
Start from clean story head `dbdea49`; its develop base is `dff5a63`.
Continue this story branch for authorization and publication documentation.

## Steps and validation

1. Fetch origin and compare local/remote story and develop histories. Fast-forward
   local develop to any remote additions before integration; preserve divergence
   by ordinary merges if necessary. No rebase, force push or branch deletion.
2. Commit authorization, merge the validated category and tool increments into
   develop, and verify ancestry, final tree and whitespace. Reuse recorded tests
   if integration adds no code changes; run relevant checks for any new conflict
   resolution or interacting remote changes.
3. Push the story and develop refs atomically to origin. Read the refs back from
   the server and compare them with local heads; resolve concurrent additions
   without overwriting remote work.
4. Record actual publication evidence, synchronize item/backlog and category plan,
   and archive this publication plan. Commit documentation on the story branch,
   merge it into develop and publish both refs under the same authorization.
   Verify final remote hashes and a clean working tree.

The parent remains In progress because shared category creation/renaming is an
unanswered scope preference. Publishing the completed presentation increments does
not answer that question. No stage/master promotion or deployment is requested.

Fetch confirmed local develop equals origin/develop at `dff5a63`, which is an
ancestor of both validated presentation commits. The story ref does not yet exist
on origin. There are no remote additions or source conflicts to reconcile.
