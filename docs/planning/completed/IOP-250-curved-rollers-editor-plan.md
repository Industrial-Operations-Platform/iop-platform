# IOP-250 — Custom counts, curved rollers and persistent model editing

Completed locally. [Authorized refinement](../items/IOP-250-locator-rollers-photoeyes.md#custom-groups-curves-and-editing-workspace).
Continue `feature/IOP-250-locator-rollers-photoeyes`, originally based on develop;
clean follow-up baseline `420c3ea`. Publication remains unapproved.

## Changes and steps

1. Extend existing API/web Locator catalogs with roller quarter-turn/S-curve
   kinds and permit single-roller groups. Reuse inline scene JSON, group bounds,
   manual assignments and legacy preservation across roller variants. Update
   OpenAPI/browser contracts, labels and framework-free editing helpers.
2. Generalize the Three.js roller adapter to sample curved paths, orient rollers
   across them and connect only adjacent rollers within each drive group. Preserve
   distinct motor colors, bounded instancing, centered footprints and rotations.
3. Replace fixed new-group presets with a labelled bounded count input. Reorder
   component dimensions ahead of lengthy group configuration. Recompose
   `LocatorWorkspace`/`SceneViewport` and feature CSS into a viewport-bounded model
   pane and independently scrolling inspector, with quick section navigation,
   components/filters and compact revision saving. Reuse shared controls/tokens;
   keep mobile model and properties visible together and preserve viewer privacy.
4. Add meaningful API/domain/geometry and browser coverage for counts 1/6/custom,
   both curved paths, motor/group retention, footprint bounds, keyboard/scroll
   behavior and editing without losing the canvas. Run API tests, relevant web
   tests, architecture/design/localization guards, contracts and builds. Inspect
   desktop and German/dark mobile renders and check links/statuses/diff.
5. Synchronize the operator guide and story, archive evidence and commit locally.

## Boundaries and validation

Locator domain/application own component validation and editing transitions;
React/Three.js own layout, scroll and geometry. Reuse Accepted ADR-0032/0037;
there is no new architectural pattern, migration or dependency-story translation.
Existing IOP-219/249 work stays open. Synthetic browser fixtures only; no private
scene rewrite, deployment, merge or push.

## Evidence and closure

- Full API suite passed: 585 tests in 56 suites, including architecture and strict
  admission, single/custom groups and legacy saves between curved variants. API
  build/OpenAPI generation and browser-contract parity passed.
- Locator web suite passed: 104 tests in six suites after the final workspace
  changes. All 47 geometry tests passed after adding extreme-aspect checks. They
  cover centered/rotated curved footprints, radial orientations, independent
  couplings, single rollers without invented idlers, counts and identity retention.
  Localization passed both tests; final web build passed TypeScript, all four
  design guards and Vite. Existing large-chunk advisory remains.
- Full browser suite passed all 24 scenarios, including wheel/keyboard inspector
  scrolling, stable canvas position during length changes, visible revision input,
  counts 1/6/11, curved-variant changes, retained saves and viewer/reference privacy.
  Final desktop English (1440px) and German/dark mobile (390px) rerun passed both
  changed scenarios with Chromium's hidden-scrollbar flag disabled; the test also
  verifies the native scrollbar occupies space. Inspected both final
  `locator-curved-rollers-editor.png` captures in ignored `apps/web/test-results/`:
  scrollbar/thumbs and separate model/property panes remain visible. Horizontal
  camera/section bars avoid tall mobile toolbars; save controls stay outside the
  scrolling body. Scene/reference configuration and history share the inspector.
- Clean-code review: framework-free catalog/group transitions retain inward
  boundaries; curved path sampling lives in the replaceable Three.js adapter.
  React scrolls only its inspector and preserves camera lifecycle/permissions.
  Classification-driven non-roller changes also clear incompatible group metadata.
  Existing JSON snapshots, authorization and persistence adapters are reused; no
  database migration or physical model activation. Database integration was not
  rerun because schema/storage code did not change.
- Item/backlog and operator guide synchronized; plan archived. Documentation
  links/statuses, whitespace and staged secret checks verified before local commit.
  Publication remains subject to owner approval under ADR-0008.
