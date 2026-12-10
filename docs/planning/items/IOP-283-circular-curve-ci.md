# IOP-283 — Restore circular curve CI validation

Status: Completed; integrated into develop and published to origin with IOP-282.

Owner request (2026-12-10): before publishing the approved BJ range change, review
the failed latest develop commit and correct validation so it can be tested on
Railway. Publication approval covers the BJ change, conditional on this correction.

Evidence: [develop validation run 48496097137](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48496097137)
at `c2c1c0f`: two desktop/mobile browser journeys time out looking for removed
Length inputs after [IOP-281](IOP-281-circular-roller-curves.md). Other 204 browser
journeys passed; Railway was skipped after validation failed.

Acceptance: reproduce both failures, update journeys to use circular configuration
and radius while retaining custom-group, viewport and save assertions, verify the
combined [IOP-282](IOP-282-bj-full-angle-range.md) stack, and publish once after
validation. Do not weaken checks, restore obsolete controls or claim hosted
deployment success without evidence.

[Full validation](../completed/IOP-283-circular-curve-ci-plan.md) and
[approved stack publication](../completed/IOP-283-stack-publication-plan.md).
