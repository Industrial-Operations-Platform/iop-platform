# IOP-288 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication. Authorized by the owner's 2026-12-12 visual refinement.
Branch: `feature/IOP-288-sphere-intensity-transition`, based on develop `c1f9a88`.
[Scope](../items/IOP-288-sphere-intensity-transition.md).

## Changes and steps

1. Update the existing Three.js sphere adapter to use the existing shared maximum
   for display intensity and a smooth spatial fade whose profile varies with that
   intensity. Keep the center dot opaque and color-matched; preserve picking.
2. Update the sphere legend and English/German explanation to distinguish display
   intensity from unchanged actual selected-total contribution in hover/details.
   Keep rings and surfaces unchanged. Synchronize visual identity/operator guide.
3. Extend sphere unit assertions for shared scale, color/opacity ordering and opaque
   matching cores. Add distant overview captures to integrated browser journeys;
   preserve existing source/picking, percentages, selection and fallback checks.
   Actual capture review also found the existing gold selection shell painting
   over the exact center; draw the opaque center above that shell so selection
   keeps an outline while the dot retains its analytical color.
4. Run relevant and complete web tests, API npm test, production build/design and
   complete browser journeys. Inspect distant and focused desktop/mobile captures
   for both measures in light/dark. Record actual evidence and any limitations.
5. Close documentation, archive the plan and commit a validated local increment.
   Publication of this new refinement branch requires explicit owner authorization.

Expected files: `equipment-spheres.ts`, sphere React legend/localization, related
unit/browser tests, design/operator docs, the IOP-287 refinement reference and this item/plan/backlog. Domain measure
calculation, API, database and source schemas remain outside the change. No new
architectural pattern. Read dependency IOP-287 is English; no translation edits.


## Results and evidence

- Presentation intensity now uses the existing mapped maximum shared across selected
  scenes. Small population shares no longer compress all sphere colors/opacity.
  Actual values and selected-total percentages remain unchanged in hover/details.
- The shader fades continuously from an opaque inner region to a transparent edge,
  with the fade profile driven by intensity. The exact core remains opaque in the
  same analytical color. Gold selection draws below the core to retain an outline
  without repainting its center. Size, zero/missing state and source picking remain.
- Focused unit tests passed; final full web suite: 88 suites / 685 tests passed.
  Fresh API npm test: 64 suites / 660 passed. Production build, TypeScript and all
  four design guards passed. No API/domain/database/source-schema changes.
- Native focused browser run: all six analytical/error 3D cases passed. Inspected
  distant/focused captures for both measures and appearances and corrected the
  existing selection-shell overpaint revealed by those images.
- Final Linux validation used a clean clone of base c1f9a88 plus the exact candidate
  files verified against SHA-256 manifest entries. Production builds, the complete
  web suite and all 206 Chromium journeys passed (8.6 minutes). Repository browser
  configuration and timeouts were retained; no skipped or weakened checks.
- Final source/test hashes still match that validated overlay. Existing filters,
  dates, camera, rings/surfaces, source selection and fallback checks remain green.
- Evidence is ignored under .railway/IOP-288/: patch-manifest.json,
  local-validation.log, browser-results/ and corrected-focused/. Inspected final
  Linux desktop/light and mobile/German/dark sphere captures. No installed data or
  real services were modified by the test fixtures.
- Documentation links, story statuses, whitespace and changed-file secret rules
  checked. Read dependency context was English; no translations were required.

The owner approved integrating this refinement into develop and publishing both
branches to origin on 2026-12-12. See the [publication record](IOP-288-publication-plan.md).
No hosted deployment outcome is inferred from Git publication.
