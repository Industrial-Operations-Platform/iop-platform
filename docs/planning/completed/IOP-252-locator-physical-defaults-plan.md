# IOP-252 — Physical defaults and preliminary roller correction

Completed implementation and compatible preliminary correction.
[Owner scope](../items/IOP-252-locator-physical-defaults.md).
Branch `feature/IOP-252-locator-physical-defaults`, created from clean develop
`183d7a4`. No sub-agents or dependency-story translation.

## Steps and files

1. Inspect current scoped development scene/reference using the existing private
   Railway operator adapter and Administrator Locator reads. Store bounded raw
   scene snapshots and proposals under ignored `.railway/IOP-252/`. Match the
   supplied crop to the original before selecting components or editing data.
2. Add a separate scoped `template-defaults.json` beside the existing measurement
   configuration and extend Locator context with
   optional metric template defaults. API domain/application owns validation;
   the private-reference adapter reads scoped data. Update host contracts and
   generated OpenAPI/browser bindings. No database migration or new architecture.
3. Web domain/application converts those defaults through the existing scene scale
   only when adding components. Reuse normalized revision fields and add optional
   per-section roller dimensions with API admission and legacy-save preservation.
   Update rendering and shared-control editing without changing saved components
   implicitly. Treat 0.65 m as transport-surface height unless clarified; use
   documented editable starter lengths/body proportions where not supplied.
4. Prepare explicit source-specific diagonal run corrections privately, including
   replacement/repositioning of the owner's provisional roller component and
   reviewed obsolete standalone motor-symbol representations. Keep unaffected and
   linked components intact, leave motor/group assignments unresolved unless the
   source/owner establishes them, and back up before any revision save. Apply only
   supported fields through current Locator.save, checking exact current baseline;
   retain unsupported future-build values as prepared, never bypass admission or
   deploy code to make a save succeed.
5. Run full API tests and relevant web/configuration/geometry/compatibility tests,
   builds, generated-contract parity and English desktop/German mobile journeys.
   Inspect renders, reread any saved scene/history and verify unchanged components.
   Synchronize guide/data model/item/backlog, archive completed increments and
   commit validated work. Ask separately before story/develop publication.

## Boundaries and evidence

Use existing scoped reference configuration, optional JSON scene fields and
immutable revision patterns under Accepted ADR-0032/0037. Customer labels and trace
coordinates stay private. Existing instances without defaults retain their current
behavior. Parent stays open if current-scene correction cannot be fully verified.
The exact profile's remaining activation is tracked in the
[active follow-up](../active/IOP-252-roller-profile-activation-plan.md).

Current development inspection uniquely resolves the supplied reference scene at
revision 2 with 173 components (18 belts, 136 standalone motor-symbol instances,
19 photoelectric sensors); there is no saved roller section to reposition. The
owner's cropped roller appears to be an unsaved edit. Current admission supports
roller kinds/groups but not the new optional roller dimensions. Preserve that
boundary: save the supported preliminary alignment and retain the exact physical
profile privately for a compatible build. No deployment is inferred.

## Evidence and limits

- API build/OpenAPI generation and browser contract generation/parity passed.
  Full API suite: 588 tests in 56 suites passed. Web Locator suites: 124 tests in
  nine suites; both localization tests, four design guards, TypeScript and the
  production build passed. Existing large-chunk and Three.js advisories remain.
- Browser regression passed the existing 28 scenarios. Both new metric-default
  scenarios completed their journeys but initially failed an overly exact
  floating-point assertion; corrected it to a tolerance comparison and reran both
  successfully. English light desktop and German dark mobile cover metric starter
  dimensions, per-section edits, folded invalid-input guards and full save/reload.
  Inspected body/surface and roller measurement captures in ignored test results.
- Private source-alignment browser preview passed against the original image;
  inspected its canvas capture. Reviewed only the selected diagonal row, not the
  whole scene or every motor cluster. Reclassified one unlinked source-symbol
  identity into the roller run and retired seven redundant unlinked symbols into
  immutable history. Drive groups/motor positions remain explicitly unassigned.
- Development Locator.save created revision 3: 166 components, with all 165
  unaffected components unchanged. A post-save object-order comparison initially
  failed; a read-only inspection confirmed the successful save before any retry.
  Deep-content verification then confirmed revision 3 and original revisions 2/1;
  no second scene save was issued. Private before/proposal/applied snapshots remain
  in `.railway/IOP-252/`.
- Scoped defaults were prepared locally and in the current development reference
  volume, separately from legacy `measurements.json`. The built private adapter
  verified the local defaults. Owner reference values are 0.65 m transport surface,
  0.05 m roller diameter and 0.45 m axial length; retained approximate belt width
  is 0.52 m. A 1 m starter length and 0.10 m belt body height are editable modelling
  starting points, not asserted plant measurements. Configuration is outside Git.
- Current development admission accepts roller kinds/groups but rejects the new
  explicit dimension profile. Its supported body/position correction is saved;
  exact profile data and the new template behavior require the compatible code.
  No deployment, code publication, surveyed position or new registry identity is
  claimed. IOP-249 frame calibration and IOP-219 activation remain independent.
- Review confirms inward dependencies, scoped customer reference data, legacy
  field preservation and existing immutable JSON revision/audit boundaries. No
  migration or new architectural pattern. Guide/data model/item/backlog, links,
  whitespace and changed indexed secret hygiene are checked before committing.
