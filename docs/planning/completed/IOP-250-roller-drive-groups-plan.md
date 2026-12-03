# IOP-250 — Roller drive groups

Completed locally. [Owner-authorized refinement](../items/IOP-250-locator-rollers-photoeyes.md#owner-requested-drive-groups).
Continue `feature/IOP-250-locator-rollers-photoeyes`, originally created from
`develop`; clean follow-up baseline `85cb593`. Publication remains unapproved.

## Changes and steps

1. Extend API/web Locator components with optional ordered `rollerGroups`, each
   with a bounded roller count and nullable, one-based motor-roller number. Keep
   this configuration in the existing JSON scene/revision pattern, with strict
   API validation and preservation when older clients omit it. Non-roller type
   changes remove the configuration. No new architecture or database migration.
2. Add framework-free group-editing/layout helpers in the web Locator feature.
   Compose a shared-control group editor into `ComponentEditor`: 8/10 add presets,
   editable counts, motor assignment/clearing and group removal. New/unconfigured
   sections do not claim a motor position; their neutral preview is unconnected.
3. Update the Three.js roller adapter to render the configured total, connections
   only within each group, and distinct motor/idler materials. Retain instancing,
   dimensions, rotation, selection and paired optical geometry.
4. Update the OpenAPI/browser contracts, German resources, operator guide and
   meaningful domain/API/geometry/browser tests. Verify mixed 8/10 groups,
   assignment changes, boundary gaps, legacy saves and read-only access. Run API
   tests, relevant web tests, architecture/design/localization guards and builds;
   inspect English desktop and German/dark mobile captures.
5. Record evidence, close the refinement, archive this plan and commit locally.

## Validation and evidence

- Full API suite: 584 tests in 56 suites passed, including architecture guards,
  strict group admission, mixed 8/10 round trips, immutable earlier snapshots,
  legacy omission preservation and explicit clearing/reclassification.
- Web Locator suite: 92 tests in six suites passed, including pure group edits,
  assignment clearing on resize/removal, bounded totals, open roller geometry,
  independent couplings, distinct motor/idler materials and unconfigured previews.
  Localization: both tests passed. Final production build passed TypeScript,
  all four design guards and Vite; existing large-chunk advisory remains.
  API build/OpenAPI generation and browser-contract parity passed.
- Full Playwright Locator suite passed all 22 scenarios, covering the new group
  controls, motor assignment/clearing, saved/reopened 8/10 groups, reader-only
  access and existing metric/navigation/private-reference behavior. Fixtures are
  synthetic; current plant scenes were not changed.
- Inspected desktop English (1440px) and German/dark mobile (390px) group editors
  and close optical/roller captures in ignored `apps/web/test-results/`. Assigned
  motors remain distinct from metallic idlers; each boundary breaks the Poly-V
  loop. Clarified local numbering in the final UI: motor numbers restart at 1
  within each group. The final two-scenario rerun passed after that copy refinement.
- Clean-code review: group edits/layout remain framework-free; React composes
  shared controls and Three.js retains bounded instanced detail. Optional inline
  configuration reuses scene JSON, current authorization, retained revisions and
  optimistic conflicts. No new architectural pattern or database migration;
  database integration is not rerun because storage adapters/schema are unchanged.
  Dependency stories read are already English; no translation is needed.

## Closure

Item/backlog and operator guide synchronized; plan archived. Documentation
links/statuses, whitespace and staged story-secret checks verified before commit.
Existing IOP-219/249 work remains independent. No private scene activation, merge,
push or deployment is included; publication requires owner approval.
