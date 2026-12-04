# IOP-252 — Repeated groups in one roller section

Completed locally. Owner follow-up on 2026-12-04 requests entering a layout such as five
groups of eight rollers for one transport component, without adding five separate
components. [Context](../items/IOP-252-locator-physical-defaults.md).
Continue clean `feature/IOP-252-locator-physical-defaults` at `e0d5ff0`, originally
created from develop. Publication and the independent exact-profile activation
remain pending.

1. Add a pure `configureRollerGroups` operation in the Locator application layer.
   Validate count/size/aggregate bounds before allocation, set all groups in one
   component, and preserve each surviving group's motor position when it fits.
   New/removed/out-of-range assignments remain explicit; do not infer motors.
2. Extend `RollerGroupsEditor` with paired Number of groups / Rollers per group
   controls, a clear computed total and an Apply group layout action. This updates
   the existing component in place. Keep first-group direct selection, individual
   exceptions, additional groups, dimensions and native/shared control behavior.
   Synchronize the layout controls with manual group edits without discarding an
   in-progress layout because an unrelated property/motor changed.
3. Reuse the existing `rollerGroups` API/revision schema and renderer. Verify 5×8
   means 40 rollers with five independent drive groups, one component identity, manual
   motor choices, no cross-group belt and save/reload. Exercise invalid/oversized
   layouts, mixed groups, resized motor assignments and straight/curved variants.
4. Run relevant web/API tests, localization/design/architecture guards, build and
   English desktop/German dark mobile browser flows. Inspect real captures; update
   guide/item/backlog, validate links/statuses/whitespace and staged secret hygiene,
   archive this finished slice and commit on the story branch.

Files: application/roller-groups.ts, React RollerGroupsEditor, German resources,
focused group/editor/geometry and API tests, Locator browser scenarios and planning
documents/operator guide. No new schema, architecture, private scene mutation,
component-length change, runtime activation or deployment.

## Evidence

- All 134 Locator tests passed in ten suites. Repeated layouts preserve one
  straight/curved/S-curve identity, compatible indexed motor assignments and
  dimensions. Invalid counts are rejected before allocation. Mixed-size edits
  synchronize the form; motor-only edits preserve a pending layout. The rendered
  5×8 section has 40 rollers, two continuous rails and 35 internal connections,
  with none crossing group boundaries.
- Full API `npm test` passed: 589 tests in 56 suites, including architecture
  guards and a new save/detail case with five groups in one component and one
  immutable scene revision. No API implementation or contract changed.
- All 34 Locator Playwright scenarios passed, including new desktop English
  light/mobile German dark flows for 5×8, individual exceptions, manual motor
  choices, oversized drafts and save/reload. Actual captures were inspected;
  controls stay within the bounded inspector and there is no page overflow.
- Both localization tests and the production web build passed; the build includes
  TypeScript and four design-boundary guards. Existing chunk-size advice remains.
- Guide, item and backlog synchronized; relative links, IDs/statuses, whitespace
  and changed indexed secret hygiene checked before commit. Captures remain in
  ignored local test evidence. No private scene write, activation, merge, push or
  deployment. The parent stays In progress for exact-profile activation.
