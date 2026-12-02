# IOP-249 — Approved integration and publication

In progress. On 2026-12-02 the owner affirmatively approved the pending publication
request and asked to merge all current IOP-249 work into develop. Under the
[ADR-0008 publication convention](../../architecture/adr/ADR-0008-story-branches.md),
this includes merging `feature/IOP-249-locator-metric-measurements` into `develop`
and pushing both branches to `origin`.

[Permanent scope](../items/IOP-249-locator-metric-measurements.md),
[metric implementation](../completed/IOP-249-locator-metric-measurements-plan.md),
[width-reference implementation](../completed/IOP-249-conveyor-width-estimate-plan.md)
and [pending drawing calibration](IOP-249-drawing-frame-calibration-plan.md).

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
