# IOP-257 — Integrated spatial analysis execution

Status: In progress. Owner request: 2026-12-05.
Branch: `feature/IOP-257-analysis-spatial-view`, created from clean `develop`.
[Permanent scope](../items/IOP-257-analysis-spatial-view.md).

## Changes and steps

1. Add a bounded Locator read use case for up to 100 exact equipment codes in one
   source location. Assets owns identity resolution; the host injects its adapter.
   Reuse the current source, site transaction, profile/grant checks, scene storage
   and reference-dimension read. No schema or new architectural pattern is needed.
2. Extend the Locator HTTP contract and browser application port. Add a read-only
   embedded viewer with explicit placement choices, coverage, camera navigation,
   frequency/alarm-seconds overlays and accessible per-equipment values. Extend
   the existing Three.js adapter using shared heatmap identity tokens.
3. Analysis owns complete report-to-measure preparation and chart selection.
   Host composition injects the Locator presentation into Analysis via a render
   port; features do not import each other's adapters. Offer the view in Find
   equipment and the open analysis; synchronize family period inspection.
4. Update English/German presentation, scoped styles, operator documentation,
   item/backlog and evidence. The dependency stories read are already English;
   no translation-only changes are required.

Expected files: `apps/api/src/modules/{assets,asset-locator}/`, Locator host
composition/contracts/controller and OpenAPI; `apps/web/src/features/{analysis,
asset-locator}/`, host composition, localization/contracts; relevant API/web/browser
tests, `infra/database/test/asset-locator.spec.cjs`,
`docs/development/asset-locator.md` and this story's planning files.

## Validation and evidence

Run API `npm test`, web tests/build (including architecture/design/localization),
contract consistency and targeted Playwright desktop/narrow journeys. Inspect
actual screenshots. Cover exact mapping precedence, scope and current grants,
100-code bounds, missing/ambiguous/unplaced states, full selected-set heat values,
multiple scenes, chart-to-model focus, model-to-statistics selection, changed
periods and late responses. Run PostgreSQL integration when a local runtime is
available; record any concrete limitation. Preserve private plant data.

Backend evidence: API build/OpenAPI generation and contract consistency pass.
The full API suite passes 615 tests, including exact identity precedence,
100-code admission, current grant denial, transport and inward dependencies.
The PostgreSQL regression scenario was added and its JavaScript syntax checked;
it cannot run here because Docker/PostgreSQL executables and services are absent.
No database migration or private data mutation is required. Final frontend and
browser evidence will be recorded after the remaining presentation checks.

## Closure

Record actual results, synchronize acceptance/status and move the finished plan
to `completed/`. Commit validated changes locally. Publication requires the owner's
explicit approval for this story branch and `develop` to `origin`.
