# IOP-292 — Restore camera transitions in integrated validation

Status: Completed; included in the owner-approved develop/origin publication.
Owner requested correction and explicitly authorized GitHub publication on
2026-12-12.

[Actions run 194](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48950801428)
at `6904a22` passed scripts, API, web and PostgreSQL checks but failed four of
206 browser journeys. Analytical floor pixel assertions and Locator bottom-view
checks fail in desktop English and mobile German. Railway was skipped.

## Scope and acceptance

- Reproduce and fix camera commands lost during asynchronous renderer creation
  or replacement, preserving selected view names and floor-cut behavior from
  [IOP-290](IOP-290-front-view-selection.md) and
  [IOP-291](IOP-291-sphere-floor-clipping.md).
- Keep camera controls unavailable until their renderer can execute commands;
  cover initial rendering, redraws, bottom view, focus and overview readiness.
- Retain strict pixel, selection, floor, geometry and save assertions. Run the
  corrected browser journeys and full browser suite, plus affected unit/build
  checks; reuse successful exact-revision CI evidence for unchanged layers.
- Record evidence and commit the bounded fix. Publish the correction branch and
  develop under the owner's explicit authorization; do not bypass checks or infer
  deployment success.

Asset Locator owns the existing React/Three.js adapters under Accepted ADR-0032.
No API/schema, architectural boundary, rendering palette or CI bypass is planned.

[Execution and validation](../completed/IOP-292-camera-readiness-plan.md).
