# IOP-250 — Execution plan

Completed locally. [Authorized scope](../items/IOP-250-locator-rollers-photoeyes.md).
Branch: `feature/IOP-250-locator-rollers-photoeyes`, created from clean `develop`
at `7ffec07` before edits. Existing IOP-219/249 activation/calibration work remains
independent. Dependency stories read are already English; no translation is needed.

## Changes and steps

1. Extend API/web Locator domain catalogs with `roller-conveyor`; update generated
   OpenAPI/browser contracts, component creation labels and localized presentation
   labels. Keep existing JSON revisions, authorization and concurrency unchanged.
2. Add bounded roller/coupling geometry within the web Three.js adapter and replace
   the photoelectric solid bar with facing optical bodies and a dashed line.
   Verify selection updates and resource disposal for line materials as well as
   meshes. Existing editor/filter controls own type changes; no new domain rule.
3. Cover geometry openings, dimension extremes, rotations and paired optics;
   exercise API save/reload and browser conversion, addition, filters and saving.
   Update the operator guide and inspect actual desktop/mobile light/dark renders.
4. Run full API tests, relevant web tests, architecture/design/localization guards,
   generated-contract parity and production build. Check documentation links,
   statuses and diff; record evidence, archive the plan and commit locally.

## Validation and evidence

- Full API suite passed: 582 tests in 56 suites, including hexagonal boundaries,
  catalog admission, targeted conversion, retained asset placements/history,
  optimistic conflicts and revoked management. API build/OpenAPI generation and
  generated browser-contract parity passed.
- Full web suite passed: 448 tests in 63 suites. The Locator rerun passed 88 tests
  in five suites after label/optical-emphasis refinements. After the final exposed
  pulley/instancing refinement, all 31 geometry tests passed. They cover open
  roller gaps, transverse cylinders, bounded repetition, rotations/extreme
  dimensions, facing optics, computed dash distances and light/dark emphasis.
- Final web production build passed TypeScript, all four design guards and Vite.
  The existing large-chunk advisory remains. No new dependency or migration.
- All 22 initial Playwright Locator scenarios reported passed, including viewer
  privacy, camera navigation, metric editing and the new mixed-equipment scenes.
  The sandboxed runner stalled during server teardown and was interrupted after
  those results. The final two changed scenarios were rerun with normal Windows
  process cleanup and exited successfully: 2 passed. They exercise conversion,
  adding rollers, filters, complete revision saves, English desktop (1440px) and
  German/dark mobile (390px), with no overflow or browser errors.
- Inspected the final top/perspective and `locator-optics-detail.png` captures in
  ignored `apps/web/test-results/`. Rollers use shared muted/highlight tokens for
  contrast in both appearances; exposed Poly-V pulleys/ribs stay separate from
  the load surface. Facing optical bodies and the thin dashed beam remain clear.
  Repeated detail uses existing Three.js instancing (seven draw objects per segment).
- Clean-code review: catalogs/validation remain framework-free; React reuses
  existing editing/filter controls; Three.js owns all visual detail. Existing
  selection/disposal traversal handles line materials and shared geometries.
  The optical line uses the documented [dashed material](https://threejs.org/docs/pages/LineDashedMaterial.html)
  and [computed line distances](https://threejs.org/docs/pages/Line.html).
  No new architectural pattern, dependency-story translation, private image copy
  or saved plant-scene mutation. Database integration was not rerun because the
  existing JSON persistence/authorization adapters and schema are unchanged.
- Commands use `npm.cmd` because PowerShell blocks its npm shim. All 262 local
  documentation links, story IDs/statuses and `git diff --check` passed.

## Closure

Item/backlog and operator guide synchronized; plan archived. Publication requires
the owner's approval under ADR-0008. Existing IOP-219/249 pending work remains open;
no merge, push, deployment or private-model activation is included.
