# IOP-249 — Execution plan

Completed locally. [Authorized scope](../items/IOP-249-locator-metric-measurements.md).
Branch: `feature/IOP-249-locator-metric-measurements`, based on clean develop
`9d74d48`. No unmerged prerequisite. No real plant length was supplied during
execution; the scale setup is ready for that input and existing scenes stay unscaled.

## Changes and steps

1. Add optional `widthMeters` metadata to Locator scene content, its API validator/
   DTO and generated contract. Keep stored component coordinates/dimensions and
   old snapshot meanings unchanged; reject invalid scale metadata. Reuse revision
   storage and authorization, with no database migration.
   Preserve optional scale for older clients that omit it on the same reference;
   explicit null clears it. Protect scaled scenes from prepared-model replacement
   in `model-preparation.ts` and verify that guard.
2. Add framework-free conversion/formatting helpers in the web Locator feature.
   Derive all physical axes from the renderer's existing width/depth/height ratios;
   centralize those ratios so UI and rendering cannot drift.
3. Add scene-scale setup (full width or a known selected component length), metric
   component/group controls and a visible measurement/grid reference. Reuse shared
   controls/tokens and German resources. Automatic cm below 0.4 m uses absolute
   length for negative elevations and keeps the active input unit stable.
4. Update operator/architecture data-model documentation and focused API/web/
   browser tests. Run API/web builds and relevant/full tests, generated-contract
   parity, design/architecture/localization checks and actual desktop/mobile
   rendering. Check documentation links, IDs/statuses and final diff.

## Validation and evidence

- API build/OpenAPI generation and typecheck passed. Full API suite: 579 tests
  in 56 suites passed, including architectural boundaries. New checks cover
  revision round trips, bounds, legacy saves preserving omitted metadata, explicit
  clearing, revoked write access and scale changes resetting survey claims.
  Prepared-model tests protect scenes with an operator-supplied metric scale.
- Full web suite passed 434 tests in 63 suites. After the final small-value
  formatting and reader refinements, all 77 focused Locator/measurement/geometry/
  lifecycle/localization tests in six suites passed. Checks include aspect-ratio
  round trips, absolute 0.4 m threshold, stable input units, negative elevations,
  invalid input blocking saves and equal physical steps on every axis.
- Final web build passed TypeScript, all four design guards and Vite. Browser
  generated-contract parity passed. The existing large-chunk advisory remains.
- Final Playwright Locator suite: 18 scenarios passed. The two new metric journeys
  use a known 3 m conveyor, verify 30 cm width/9 cm height, cross the 0.4 m display
  threshold and persist one-centimetre moves on all axes. Scale survives reload
  and normal viewing. Existing selection/filter/save, navigation, hover, role,
  private-reference and WebGL fallback cases also passed.
- Inspected `locator-metric-reference.png` screenshots at 1440px English/light
  and 390px German/dark in ignored `apps/web/test-results/`. Measurement controls,
  units, the world-space scale bar and grid spacing remain legible and within the
  viewport; overflow assertions passed. Browser requests use synthetic fixtures,
  with no changes to real scenes, registry assets or private references.
- Clean-code/compatibility review confirms unchanged stored normalized units,
  additive optional metadata, one shared set of rendering proportions and pure
  conversion helpers. Existing JSON snapshots/revisions/permissions own storage;
  no new architecture pattern, migration or dependency-story translation was
  needed. Real PostgreSQL integration was not rerun because its storage path and
  schema are unchanged. The scale is an operator reference, not a physical survey.

## Closure

Item/backlog completed, guide/data-model documentation synchronized and plan
archived. Documentation links, IDs/statuses and whitespace checks passed. Local
commits are automatic within scope; merging/pushing this story still needs owner
approval. No publication, deployment or private-model activation is included.
