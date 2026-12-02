# IOP-248 — Approved publication

Completed on 2026-12-02. The owner approved the stated publication sequence:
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

## Publication evidence

Fetch confirmed develop parity at `22b0aeb`. Authorization commit `b99e0b6`
merged without conflicts into develop as `f9b06a6`. Story/develop tree equality,
implementation ancestry and unchanged application inputs relative to validated
`af8b354` passed. The recorded implementation validation remains applicable;
this publication changes only planning documentation.

The atomic push succeeded. Independent `git ls-remote` confirmed story `b99e0b6`
and develop `f9b06a6` on origin. Item/backlog now mirror publication and this plan
is archived. The documentation closure is committed, integrated and pushed under
the same approval; final remote parity and working-tree status are reported to
the owner. Existing automation may run; no hosted CI or deployment result is
inferred from Git publication.
