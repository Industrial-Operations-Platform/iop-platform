# IOP-289 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication. Authorized by the owner's 2026-12-12 color-scale refinement.
Branch: `feature/IOP-289-sphere-activity-colors`, based on develop `3569173`.
[Scope](../items/IOP-289-sphere-activity-colors.md).

1. Extend shared identity roles with four sphere activity colors. Reuse them in
   sphere interpolation and a dedicated legend gradient, keeping surface colors
   and the accepted fade/intensity calculation unchanged.
2. Color known zero cores green. Keep missing/invalid values distinct and prevent
   the gold halo from repainting the core. Update English/German explanations.
3. Add meaningful color-anchor/zero/missing tests, preserve existing rendering and
   selection checks, and synchronize visual identity/operator/parent context docs.
4. Run relevant and full web tests, API npm test, production build/design guards
   and desktop/light plus mobile/German/dark 3D journeys. Inspect both sphere modes,
   zero and nonzero cores, gradient alignment and distant/focused captures.
5. Record evidence, archive the plan and commit locally. Publication of this new
   refinement branch requires explicit owner authorization.

Expected files: identity tokens, sphere renderer, React legend/CSS/localization,
unit/browser tests as needed, design/operator docs, IOP-288 reference and this
item/plan/backlog. No source-data, metric, API, database or shader-opacity changes.
Read dependency IOP-288 is English; no translation-only edits.

## Results and evidence

- Added shared sphere roles: green #16a34a, yellow #f5d442, orange #f07c16 and
  intense red #e00000, shared by light/dark themes. Core/cloud use the same four
  stops; the legend uses matching linear-sRGB interpolation. Surface colors and
  the accepted intensity/fade/geometry remain unchanged.
- Known zero is an opaque green core without an activity cloud. Absent/invalid
  measurements and invalid positive scales cannot become false green zero markers.
  Gold selection preserves the analytical center color. Exact values/shares remain.
- Focused sphere/React/design tests: 19 passed. Full web suite: 88 suites /
  688 tests passed. Fresh API npm test: 64 suites / 660 passed. Final production
  build/TypeScript and all four design guards passed.
- Browser regression: six integrated analytical/error 3D scenarios passed using
  repository configuration, including desktop/light and mobile/German/dark, both
  metrics, shared scale, selection, picking, camera, unavailable data and fallback.
- Visually inspected the intense-red maximum, green zero core, distant/focused
  scenes and the matching green-to-red legend. Captures remain ignored under
  .railway/IOP-289/browser-results/. Windows test helpers were stopped after all
  scenarios completed; the test runner exited 0.
- Documentation, IDs/statuses, whitespace, changed-file secret rules and the
  bounded story delta reviewed. No API/domain/database/source-schema changes or
  translations. Owner approved publication on 2026-12-12; see the [publication record](IOP-289-publication-plan.md).
