# IOP-291 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication.
Authorized by the owner's 2026-12-12 request.
Branch: `fix/IOP-291-sphere-floor-clipping`, based on
`fix/IOP-290-front-view-selection` at `f50b57d` (validated camera story).
[Scope](../items/IOP-291-sphere-floor-clipping.md).

## Changes and steps

1. Share the renderer's actual floor height with equipment-spheres.ts. Enable
   local material clipping and apply a world-horizontal plane to core, shader
   cloud and halo. Use Three.js shader clipping chunks; retain existing fade.
2. Filter clipped core ray intersections so hidden regions cannot win picking.
3. Extend equipment-spheres unit coverage and analytical browser scenarios,
   including both modes, low/elevated origins, hidden floor and below-floor views.
4. Synchronize sphere behavior in design/visual-identity.md and
   development/asset-locator.md. Validate relevant/full web tests, production
   build/type/design/architecture, API tests and desktop/mobile WebGL. Review this
   story's own delta and the cumulative batch, archive evidence and commit locally.

Expected files: Three.js sphere/renderer adapters, equipment-spheres.spec.ts,
analysis-spatial.spec.ts, the two canonical documents and this item/plan/backlog.
Dependencies read are English; no translation-only edits required.

## Validation and evidence

- Initial sphere/surface/geometry tests: 3 suites / 81 tests passed.
- Browser coverage now samples actual WebGL pixels above/below the floor with
  the base hidden, for each sphere measure and appearance. Above-floor activity
  must remain colored; below-floor samples must match the canvas background.
  Front and underside captures supplement the existing selection/hover journey.
- Full web suite: 88 suites / 707 tests passed, including architecture checks.
  Production web build, TypeScript and all four design guards passed. The
  unchanged API passed all 64 suites / 660 tests on the preceding stack head.
- All six integrated analytical/Error analysis WebGL scenarios passed at 1440px
  English/light and 390px German/dark. Inspected front cuts and underside captures
  in .railway/IOP-291/browser-results-final/. No shader or application errors.
- The longer browser journey initially reached the existing 30-second limit
  after its pixel assertions passed. Its per-test budget is now 60 seconds for
  the added floor/camera checks; both complete journeys pass in about 30 seconds.
  Verified test helpers were stopped after scenarios finished to complete Windows
  teardown; the final Playwright runner exited 0.
- The adapter shares the floor's actual height (-.001 metric, -.15 schematic)
  across core/cloud/halo materials. Raycasting rejects clipped core intersections.
  Positions, intensity/fade, colors, zero/missing facts and non-sphere modes remain.
- Reviewed the incremental delta against f50b57d and the combined batch against
  develop; documentation links, IDs/statuses, whitespace and changed-file secret
  rules checked. No API/schema/domain changes or translations.
- Owner approved publishing both stack branches and develop on 2026-12-12;
  see the [batch publication record](IOP-291-batch-publication-plan.md).
