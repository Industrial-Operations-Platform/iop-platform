# IOP-250 — Approved integration and publication

Completed. The owner's 2026-12-03 affirmative reply, "esta bien", approves the
preceding request to merge `feature/IOP-250-locator-rollers-photoeyes` into develop
and push both branches to origin under ADR-0008. The newly requested category
work will be a separate story/review; it is not part of this publication.

[Permanent scope](../items/IOP-250-locator-rollers-photoeyes.md) and
[validated final increment](../completed/IOP-250-curved-rollers-editor-plan.md).
Initial story head: `a24d933`; local/tracked develop: `7ffec07`. Clean tree verified.

## Steps and validation

1. Fetch origin, verify develop parity and retain any remote work. Commit this
   authorization on the existing story branch before integration.
2. Merge the story into develop without rewriting history. Verify ancestry,
   tree equality and unchanged application inputs relative to `a24d933`; reuse
   its API, Locator, geometry and desktop/mobile browser evidence while unchanged.
3. Atomically push both refs, independently verify remote hashes, then record
   evidence in this plan and synchronize the item/backlog. Archive the plan and
   commit/integrate/publish that documentation closure under the same approval.
4. Verify final parity and clean state before starting the category story from
   the integrated develop branch. Preserve stage/master and review branches.

Expected changes: this plan and IOP-250 item/backlog. Check documentation links,
statuses and whitespace. No code changes, force push, branch deletion, manual
deployment, private scene activation or completion of IOP-219/249 is included.
Existing CI may run; Git publication does not establish hosted-version success.

## Evidence

Fetch confirmed develop parity at `7ffec07`. Authorization commit `b66bf0b`
merged without conflicts into develop as `99b1dbd`. The merged tree equals the
story tree, includes all three implementation commits and has identical
application inputs to validated `a24d933`; its recorded checks remain applicable.

The atomic push succeeded. Independent `git ls-remote` confirmed origin story
`b66bf0b` and develop `99b1dbd`. Item/backlog are synchronized with published
status. This documentation closure is committed/integrated/published under the
same approval, with final hashes and clean state reported to the owner.
