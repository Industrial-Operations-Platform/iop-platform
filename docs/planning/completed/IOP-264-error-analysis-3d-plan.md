# IOP-264 — Execution plan

Status: Completed. Owner-authorized request, 2026-12-07.
Branch: `feature/IOP-264-error-analysis-3d`, created from `develop` at `7d9cbbc`.
[Item](../items/IOP-264-error-analysis-3d.md).

## Changes and steps

1. Extend the Analysis React workspace's existing view eligibility to scoped Error
   analysis. Reuse `SpatialEquipmentAnalysis` around focused/ranked error content
   and supporting tables; keep other templates and individual/family views intact.
   Expected runtime file: `apps/web/src/features/analysis/adapters/react/Workspace.tsx`.
2. Add a browser regression in `apps/web/e2e/error-analysis-spatial.spec.ts` for
   progressive navigation, deferred reads, retained filters, selected model target,
   both error presentations and all three view modes at desktop/narrow widths.
3. Run relevant browser regressions and the full web tests/build (including design,
   architecture and localization guards). Inspect rendered desktop/mobile evidence.
4. Record results, close the item/backlog and archive this plan; commit only IOP-264
   files. Request publication approval after the validated local increment.

Analysis presentation reuses the host-injected Locator renderer, explicit scoped
identity and existing report measures under ADR-0032/0037/0039. No domain policy or
transport changes are needed. Consulted dependency stories are already English.
Preserve the pre-existing change to `active/IOP-262-publication-plan.md` untouched
and exclude it from this story's commit.

## Validation and evidence

- `npm.cmd test --workspace @iop/web`: 79 suites, 561 tests passed, including
  existing spatial presentation/fallback, use cases, design and localization.
- `npm.cmd run build --workspace @iop/web`: passed TypeScript, four design guards
  and production bundling. Existing large-chunk advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 cross-module/frontend architecture checks passed.
- Final web typecheck passed after formatting the extracted presentation component.
  Validated 273 local documentation links, IDs/statuses, changed-file whitespace
  and secret hygiene for all five story files.
- Production-preview Playwright command with `error-analysis-spatial.spec.ts`,
  `analysis-spatial.spec.ts`, `analysis-drilldown.spec.ts`,
  `focused-error-analysis.spec.ts` and `single-equipment-analysis.spec.ts`:
  all 13 scenarios passed (exit 0). On Windows, the runner waited for its child
  servers during teardown; stopping only those four test-owned Node processes
  allowed normal successful completion. No application/configuration workaround.
- Four new scenarios traverse Halle → Bereich → Equipment → Error analysis,
  covering one focused error and three ranked errors at 1440px English/light and
  390px German/dark. They verify deferred location reads, exact scoped equipment,
  selected placement, all modes, model-state retention between mixed/model views,
  unchanged report requests/months/filters, no writes, page errors or overflow.
- Visually inspected desktop mixed and mobile model-only screenshots under ignored
  `apps/web/test-results/error-analysis-spatial-*/`. The existing model, camera
  controls and metric overlays are reused; narrow mixed layouts put the model first.
  Browser evidence uses synthetic fixtures and does not change installed data.

## Closure

All acceptance criteria are met. Item/backlog and plan location are synchronized.
Review confirms only Analysis React composition changed: the shared model wrapper
contains focused/ranked content and tables, while the existing renderer and its
scoped read permissions remain intact. Preserve the unrelated IOP-262 working-tree
change. The owner approved integration/publication on 2026-12-07; follow the
[publication plan](../active/IOP-264-publication-plan.md).
