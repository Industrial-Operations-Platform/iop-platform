# IOP-248 — Approved publication

In progress. On 2026-12-02 the owner approved the stated publication sequence:
merge `feature/IOP-248-locator-component-editing` into `develop` and push both
branches to `origin`. [Scope](../items/IOP-248-locator-component-editing.md) and
[validated implementation](../completed/IOP-248-locator-component-editing-plan.md).

## Steps and validation

1. Verify the working tree, fetch origin and check develop parity. Initial tree
   is clean; story is `af8b354`, local/tracked develop is `22b0aeb`. Commit this
   authorization and item/backlog status on the existing story branch.
2. Merge into develop without rewriting history. Verify implementation ancestry
   and tree equality, then atomically push both refs. Independently verify their
   remote hashes with `git ls-remote`.
3. Record actual publication evidence, update the item/backlog and archive this
   plan. Commit and publish the documentation closure under the same approval.
   Verify final remote parity and a clean working tree.

Expected files: this plan, the IOP-248 item and backlog. Check local links,
statuses and whitespace. Existing implementation checks remain applicable if
application inputs are unchanged. Preserve unrelated branches and data; no branch
deletion, force push, stage/master promotion or manual deployment is included.
