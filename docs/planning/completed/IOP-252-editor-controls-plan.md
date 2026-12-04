# IOP-252 — Clear group counts and organized component controls

Completed locally. Owner follow-ups report that typing 6/8 in the new-group draft does
not change a section, and request an organized inspector with a gamepad-style
direction control. [Permanent context](../items/IOP-252-locator-physical-defaults.md).
Continue the clean `feature/IOP-252-locator-physical-defaults` branch at `bec968f`,
originally created from develop. Publication remains unapproved.

## Changes and validation

1. `RollerGroupsEditor`: when no group exists, offer an explicit roller-count
   selector that creates the first group immediately on selection. Existing group
   counts update immediately as before. Separate the additional-group draft and
   plus action with clear heading/labels. Keep 1–64/custom counts, aggregate limits,
   independent groups and manual motor assignment; never configure groups on load.
   Restore focus to the first group's selector after creation so native keyboard
   changes continue without a new click.
2. `SelectionEditor`: compose shared IconButton/ActionIcon controls in a planar
   arrow cross and a distinct vertical elevation pair. Preserve translated names,
   tooltips, keyboard operation, 44px targets, pending/invalid-step guards and
   existing movement/bounds rules. Keep presentation settings in the workspace
   so organizing the single/multiple selection view does not reset the step.
3. `ComponentEditor`, `LocatorWorkspace`, `ComponentTemplatePicker`,
   `MetricLengthField` and `locator.css`: arrange identity, dimensions, position,
   movement, rollers and mapping/evidence in labelled groups with consistent
   two-column rows and aligned input/unit controls. Round synchronized numeric
   display to six decimal places to hide normalized-coordinate floating noise;
   retain precise stored values and untouched typed input while focused. Test
   that formatting never calls the model-change callback. Keep field contents mounted,
   invalid drafts/save guards, permissions, camera state and bounded inspector.
   Keep revision note/save usable on narrow screens. Use the shared collapse icon
   in a one-row tool header so the complete movement cross fits the mobile scroll
   viewport. Shared controls/tokens remain
   canonical; feature CSS only owns the layout/composition.
4. Add meaningful group/renderer and movement tests; adapt existing browser journeys
   to the explicit first-group selector. Verify 6→8 changes, motor clearing when
   shrinking, multiple groups, save/reload, arrow keys/Enter/Space, metric step on
   every axis, selection changes, folded invalid fields and desktop English/dark
   German mobile. Run Locator/localization/design/architecture guards and web build;
   inspect actual captures. No API/storage change or private scene mutation.
5. Synchronize guide/item/backlog and evidence, check links/IDs/statuses/whitespace
   and changed indexed secret hygiene, archive this completed UI slice and commit.
   Keep the separate exact-profile activation open.

Existing ADR-0032/0037 presentation/application boundaries suffice; no new pattern
or dependency-story translation.

## Evidence

- All 128 Locator tests passed in ten suites. New cases inspect actual rendered
  roller instances after 6→8 changes, cleared out-of-range motor assignments,
  explicit additional-group drafts, arrow-only accessible names and invalid-step
  guards. Workspace tests verify physical-step retention across component and
  single/multiple selection changes. Display formatting retains precise callback
  values and never writes geometry while merely synchronizing or blurring.
- All 32 Locator browser scenarios passed. Four final desktop/mobile pad/folding
  scenarios passed again after focus restoration and the compact toolbar change.
  Native ArrowDown changes 6→8, Enter/Space move the component, and save/reload
  retains groups and all three movement axes. Assertions verify aligned input
  rows, 44px targets, the complete pad inside the mobile viewport and no page
  overflow. Existing curves, custom groups, metric sizes, camera and privacy
  workflows remain covered.
- Inspected English light desktop and German dark mobile organized-field,
  first-group and movement-pad screenshots under ignored web test results. Initial
  browser checks exposed floating-point display noise; fixed presentation-only
  synchronization and reran the affected coverage successfully.
- Web production build passed TypeScript, four design guards and Vite. Both
  localization tests and 26 API architecture-boundary checks passed. API/storage
  code is unchanged in this UI slice; earlier full API evidence remains applicable.
  Existing large-chunk/Three.js advisories remain.
- Guide/item/backlog synchronized. Scope review, relative links/statuses,
  whitespace and changed indexed secret hygiene are checked before the local
  commit. No private scene mutation, activation, merge, push or deployment.

Keep the parent In progress for its independent exact-profile activation plan.
