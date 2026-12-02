# IOP-249 — Approved integration and publication

Completed on 2026-12-02. The owner affirmatively approved the pending publication
request and asked to merge all current IOP-249 work into develop. Under the
[ADR-0008 publication convention](../../architecture/adr/ADR-0008-story-branches.md),
this includes merging `feature/IOP-249-locator-metric-measurements` into `develop`
and pushing both branches to `origin`.

[Permanent scope](../items/IOP-249-locator-metric-measurements.md),
[metric implementation](../completed/IOP-249-locator-metric-measurements-plan.md),
[width-reference implementation](../completed/IOP-249-conveyor-width-estimate-plan.md)
and [pending drawing calibration](../active/IOP-249-drawing-frame-calibration-plan.md).

## Steps and validation

1. Verify the clean tree, fetch origin and check develop parity. Initial story
   head is `c553ee2`, containing validated `2d1a4b5` and `e2b50a2`; local/tracked
   develop is `9d74d48`. Commit this authorization and synchronized planning state
   on the existing story branch.
2. Merge the current IOP-249 branch into develop without rewriting history.
   Check ancestry, story/develop tree equality and unchanged application inputs
   relative to validated `e2b50a2`. Reuse its API 581/web 441/browser 20 passing
   results while those inputs remain unchanged.
3. Atomically push both refs and independently verify remote hashes. Record actual
   evidence, archive this publication plan, and commit/integrate/publish its
   documentation closure under the same authorization. Verify final parity and
   a clean working tree.

Expected files: this plan, the IOP-249 item/backlog and the active drawing-frame
plan. Check links, IDs/statuses and whitespace. Keep IOP-249 In progress for the
missing complete drawing/frame mapping; publication does not finish calibration.
Preserve other stories, private data/configuration and review branches. No branch
deletion, force push, stage/master promotion or manual deployment is included.

## Publication evidence

Fetch confirmed develop parity at `9d74d48`. Authorization commit `9bffd4c`
merged without conflicts as develop `6569545`. The resulting tree equals the
story tree and retains all three requested increments (`2d1a4b5`, `e2b50a2`,
`c553ee2`). Application inputs are identical to validated `e2b50a2`, so its API
581/web 441/browser 20 results remain applicable; publication adds only planning
evidence and does not require repeating unchanged implementation tests.

The atomic push succeeded. Independent `git ls-remote` confirmed story `9bffd4c`
and develop `6569545` on origin. Item/backlog now reflect published metric support;
the A0/frame calibration execution remains active and the parent stays In progress.
The documentation closure is committed, integrated and pushed under this same
authorization, with final hashes/parity and tree status reported to the owner.
Existing CI/deployment automation may run; no hosted build or live-version success
is inferred from Git publication and no manual deployment was performed.
