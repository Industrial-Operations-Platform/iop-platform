# IOP-261 — Transparent metric crowns execution

Status: Completed; publication and full CI verified on 2026-12-07. Owner authorization: 2026-12-07.
Branch: `feature/IOP-261-transparent-metric-crowns`, from clean develop `2d463f6`.
[Item](../items/IOP-261-transparent-metric-crowns.md).

## Changes and steps

1. Locator application supplies positive minima alongside existing per-measure
   maxima after exact scene/component aggregation. All scenes use the same range;
   zeros and missing coverage retain their existing meanings.
2. Replace bars/arcs in the Three.js metric adapter with real annular volumes.
   Map positive values logarithmically between fixed nominal heights 0.55–2.4
   schematic units, with equal values at the midpoint. This bounds outlier height
   without changing exact report values. Use approximately 42% opacity, depth
   testing and no transparent depth writes, keeping both hollow centers and picking.
3. Update the analytical legend with each positive min/max and the relative,
   logarithmic height explanation. Keep complete data/zero states, selection colors,
   source-code hover and frequency/time visibility. Update English/German resources
   and the existing design/operator contracts.
4. Verify pure scale and aggregation properties, real geometry/materials, selection,
   overlapping crowns and the prior mobile context-loss regression. Run full web
   tests/build and relevant browser journeys, inspect screenshots, synchronize
   item/backlog, archive the plan and commit locally. Publication needs approval.

Expected files: Locator `application/equipment-heat.ts`, Three.js `equipment-metrics.ts`
and renderer wiring, React analysis scene; localization; web geometry/scale/scene
tests and analytical browser fixtures; `docs/design/visual-identity.md`,
`docs/development/asset-locator.md` and IOP-261 planning files.
Existing application/adapters own this presentation; no new boundary, architectural
pattern, API, schema or private-data mutation. Read dependency stories are English.

## Validation

Run focused aggregation/geometry/viewport tests, complete web suite and production
build (typecheck/design guards). Browser checks cover normal and clustered sensors,
zero and missing data, crown hover/picking, view modes, selection and desktop/mobile
reference fallback. Include the complete Locator browser scenarios if shared
rendering regressions warrant it. Check documentation links, IDs/statuses, whitespace
and changed-file secret hygiene. Do not claim remote CI or delivery before verified.

## Verified evidence

- Focused aggregation, scale, geometry, viewport, identity and localization checks:
  7 suites / 89 tests passed. Scale cases cover monotonicity, extreme positive
  ranges, clamping, unit conversion, equal/single-positive values and zeros. Annular
  geometry retains its open center, component IDs and independent selection colors.
- Full web suite: 79 suites / 553 tests passed. Production build, four design
  guards and final TypeScript check passed; the existing bundle-size advisory remains.
- All 45 Locator browser scenarios passed, including editor/reference privacy,
  component hover, all template families, camera/view state, mobile context loss and
  recovery. The final two analytical desktop/light and mobile/dark scenarios passed,
  covering view modes, exact tooltip values, crown picking, minimum/maximum ranges,
  clustered translucent markers, selection and period changes with no model writes.
- The clustered analytical fixture clones the returned scene before changing
  positions, preserving normal placements for the next scenario. Both scenarios
  were rerun together after this isolation correction.
- Actual normal/clustered WebGL screenshots in ignored
  `apps/web/test-results/IOP-261-analysis/` were visually inspected. Transparent
  materials use depth testing with depth writes disabled; zero baselines remain
  visible while missing data has no marker. Exact counts/time are unchanged.
- Rendering stays in existing adapters; no API, schema, identity or installed data
  changes. Local fixture browser verification does not establish remote CI/delivery.

## Closure

Acceptance is complete, item/backlog status is synchronized and this plan is archived.
Check documentation links/statuses, whitespace and changed-file secret hygiene before
the local commit. The owner subsequently approved merging
`feature/IOP-261-transparent-metric-crowns` into develop and pushing both to origin.
Full remote validation and automatic Railway delivery succeeded; see the
[publication evidence](IOP-261-publication-plan.md).
