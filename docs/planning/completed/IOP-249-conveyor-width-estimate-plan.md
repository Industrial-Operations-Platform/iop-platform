# IOP-249 — Estimate dimensions from conveyor width

Completed locally. Owner follow-up on 2026-12-02: use an approximate 0.52 m transverse
belt width to estimate conveyor lengths and all other component sizes. Continue
on `feature/IOP-249-locator-metric-measurements` at `2d1a4b5`; the initial metric
increment is complete locally but not published. [Scope](../items/IOP-249-locator-metric-measurements.md).

## Changes and steps

1. Extend metric helpers and `SceneScaleEditor` to use a selected straight
   conveyor's transverse width, correcting for the reference aspect ratio and
   retaining rotation-independent local dimensions. For scenes without an
   explicit scale, choose an actual conveyor at the median transverse width as
   the representative; preserve existing scales and explicitly cleared scales.
2. Store the owner's 0.52 m assumption in scoped, ignored private reference
   configuration (`measurements.json`), outside generic code. Extend the existing
   private reference adapter/application context to expose the optional number.
   Prepare the local reference configuration and inspect the configured Railway
   development scope. If its identity matches, prepare the same scoped assumption
   in its private reference directory; no deployment or scene overwrite.
3. Add optional revision-bound estimate provenance (reference width and component
   identity). Show approximate units automatically for eligible unscaled scenes;
   normal editing/saving persists the estimate through the existing revision
   boundary. Existing reference-based/surveyed scales, identities, positions,
   dimensions, notes and conflict checks remain intact. Add explicit estimated
   wording to editor, viewer and read-only dimensions.
4. Prepare a private dimension preview from current scene snapshots, including
   the screenshot's conveyor when identifiable. Keep customer geometry/results
   outside Git; report only suitable summary estimates. Do not alter scene data.
5. Update API contracts/generated bindings, German resources, guide/data model,
   tests and story/backlog. Run API/web builds, relevant tests and browser journeys
   on desktop/mobile. Check scoped file rejection, provenance consistency,
   aspect ratios, median selection, existing-scale preservation and revision saves.

## Validation and evidence

- Full API suite: 581 tests in 56 suites passed. New checks validate the optional
  scoped assumption, foreign scope/unknown keys/size/symlink rejection, estimate
  provenance, legacy-save preservation and provisional-only estimated calibration.
  API build, generated OpenAPI and API typecheck passed.
- Full web suite: 441 tests in 63 suites passed. Median selection, rotation and
  aspect conversion, explicit/surveyed-scale preservation, automatic preview and
  provenance saves are covered. Final web build passed TypeScript, four design
  guards and Vite; generated browser-contract parity passed. Existing chunk-size
  and Three.js test-loading advisories remain.
- All 20 Locator browser journeys passed. New English desktop/1440px and German
  dark/mobile/390px scenarios show estimated units before authoring, use an assumed
  0.52 m width to derive 5.2 m length/15.6 cm height in a synthetic fixture, and save
  provenance without changing positions or dimensions. Existing metric editing,
  navigation, filtering, camera, privacy and context-loss behavior also passed.
- Inspected both `locator-assumed-belt-width.png` screenshots in ignored web test
  results. Estimated wording, m/cm controls and width reference are visible and
  fit each viewport; overflow assertions passed.
- Prepared and read back the scoped local `measurements.json` through the real
  private-reference adapter. A Railway application-side operator helper verified
  the configured development scope and current Administrator Locator authority,
  read current scenes through Locator's application boundary and created the same
  private assumption file with exclusive creation and read-back verification.
  It wrote no scene, placement, registry or revision data and deployed no code.
- The private current-scene preview covers 72 scenes and 10,684 components.
  Source geometry and per-component estimates remain in ignored
  `.railway/IOP-249/` artifacts. The screenshot's exact component dimensions did
  not match a current snapshot uniquely; no claim about that particular conveyor
  was made. The configured assumption will be exposed when this API build is
  activated; the current hosted code does not yet expose metric controls.
- Review confirms the 0.52 m value is scoped private configuration, absent from
  generic code. The existing private-reference, optional-context and immutable
  JSON revision patterns are reused; no new ADR or schema migration is needed.
  Real PostgreSQL persistence was not retested because that adapter is unchanged.

## Closure

Item/backlog completed, guide/data-model synchronized and plan archived. Local
links, IDs/statuses and whitespace checks passed. Commit this increment on the
retained IOP-249 story branch. Merge/push and code activation remain pending owner
authorization; the supplied measurement does not authorize publication.
