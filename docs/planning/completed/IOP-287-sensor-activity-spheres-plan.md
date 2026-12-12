# IOP-287 — Sensor-centered activity spheres

Status: Completed; included in the owner-approved IOP-287 cumulative publication. Owner-authorized on 2026-12-11.
Scope: [permanent item](../items/IOP-287-sensor-activity-spheres.md).
Story branch: `feature/IOP-286-sensor-activity-spheres`, based on `develop`
at `111e63220833b172cde4227d93c01de0ef7fe111`.
Use an isolated worktree under `tmp/worktrees/IOP-285-sensor-activity-spheres`
to preserve unrelated pending IOP-284 changes in the primary checkout.

## Changes and steps

1. Extend Locator's framework-free `application/equipment-heat.ts` with the complete
   selected-sample totals, without altering existing maxima or explicit placement rules.
2. Add a Three.js sphere adapter and integrate it in `adapters/three/renderer.ts`;
   restrict surface construction to surface modes. Keep fade geometry separate from
   source picking, reuse renderer disposal and preserve body selection colors.
3. Extend `adapters/react/EquipmentAnalysisScene.tsx`, exact hover/selection facts,
   `localization/locator-refinements-de.ts`, `docs/development/asset-locator.md`
   and the canonical visual identity with
   the two modes and a labeled contribution/fade legend. Reuse existing shared controls.
4. Cover denominator, zero/missing, alias aggregation, anchor/fade, source picking,
   selection and mode changes in relevant web tests and `e2e/analysis-spatial.spec.ts`.
5. Run web tests, build, architecture/design/localization guards and browser scenarios;
   inspect desktop/narrow screenshots, review the story delta and close documentation.

No new architecture pattern or boundary. Dependency stories read are already English;
no translation-only changes are needed.
The story was assigned IOP-286 before committing because a concurrent independent
task occupied IOP-285. Its isolated worktree retains its original directory name.

## Validation and evidence

- `npm.cmd test --workspace @iop/web`: 88 suites / 682 tests passed, including
  normalization, shared-code aggregation, zero/missing semantics, sphere choices,
  exact source picking, selection, viewport lifecycle, design and localization.
- After refining core picking through occluding geometry, the two affected sphere
  and surface suites passed again: 12 tests. Diffuse clouds and gold halos do not
  participate in raycasting; exact cores follow their visible overlay order.
- `npm.cmd run build --workspace @iop/web`: TypeScript, all four design guards
  and production bundling passed. The existing bundle-size advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 architecture checks passed. No API implementation changed.
- Playwright `analysis-spatial.spec.ts`: both integrated journeys passed at
  1440px English/light and 390px German/dark. Covered both sphere metrics,
  exact hover percentages, retained selection, no additional location reads,
  clustered components, zero/unavailable data, existing rings/surfaces, camera,
  chart/model synchronization, no horizontal overflow and context-loss fallback.
  No page/shader errors or model writes were reported.
- Visually inspected focused/clustered frequency spheres, alarm-time spheres
  and percentage legends in both appearances. Centers align with the source
  components; edges fade smoothly and gold selection remains identifiable.
  Ignored captures: `apps/web/test-results/IOP-286-spheres/`.
  Isolated fixture-only preview config: `apps/web/tmp/IOP-286-playwright.config.ts`.
- Verification reused installed dependencies through ignored junctions and an
  isolated preview on port 4176. Installed/private data and unrelated primary
  checkout changes were preserved.
- All 320 relative links in the changed documentation resolve. Story IDs/statuses
  are consistent; whitespace and changed-file secret hygiene passed for 17 files.

## Closure

All item criteria are complete locally. Item/backlog and operator/design guidance
are synchronized, with this plan archived. The reviewed delta contains only this
story's authorized implementation, tests and documentation.
Publication requires separate owner approval; no CI, hosted activation or remote
publication success is claimed.

## Integration identity mapping

This original execution evidence is preserved under canonical sphere ID IOP-287.
The independently published IOP-286 date-summary CI correction retains its ID.
Original branch, commit, worktree and ignored capture names above are historical
provenance and remain unchanged. See the [cumulative integration plan](IOP-287-sphere-integration-plan.md).
