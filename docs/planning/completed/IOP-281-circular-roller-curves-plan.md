# IOP-281 — Circular curve configuration execution

Status: Completed; integrated into develop and published to origin.
Branch: `feature/IOP-281-circular-roller-curves`, based on develop `484c65c`.
[Scope](../items/IOP-281-circular-roller-curves.md).

## Steps and ownership

1. Add an optional circular curve profile to existing Locator scene snapshots.
   Store sweep and physical shape settings together using normalized scene-width
   units for all lengths; keep legacy rectangular/elliptical snapshots unchanged.
   API domain validates the profile and application preserves omitted settings.
2. Web domain owns circular stations, center distances, count fitting and bounds;
   application owns configuration/legacy conversion and group transitions. Owner confirmed
   fixed angle/radius during spacing edits. Measure direct center-to-center distance
   as the chord on the roller-center circle, fitting a bounded whole count. Store
   angle/outerRadius/rollerLength/rollerDiameter in the new profile; it replaces
   legacy rollerDimensions for circular configurations and keeps shape units uniform.
   Reuse one group-resizing helper for the existing S-curve and new circular
   transitions so motor retention and group limits are not duplicated.
3. React uses shared numeric/metric fields for angle, outer tip radius, roller
   length/diameter and spacing, displaying derived count. Hide independent total
   length/width for circular profiles. Three.js renders radial barrels/rails from
   the circular domain geometry with no ellipse fitting or nonuniform stretching.
4. Update DTO/OpenAPI/browser bindings, conversions/default creation, localization
   and focused domain/application/API/browser tests; synchronize operator/model docs.
5. Run API tests, relevant web tests, builds/contracts/design/architecture guards;
   inspect desktop/mobile captures, record evidence, close documentation and commit.

Expected files: Locator API domain/application/DTO/contracts; web Locator
domain/application/React/Three adapters, localization and focused tests; operator,
data-model and planning docs. Reuse existing optional profile/snapshot patterns;
no migration or new architectural boundary. Read IOP-279/250 stories are English.

## Validation and evidence (2026-12-10)

- API full suite: 64 suites / 658 tests passed, including strict circular profile
  admission, inclusive/fractional angles, finite radius/roller sizes, incompatible
  fields/kinds, minimum closed counts, immutable revisions, old-client omission
  and explicit legacy conversion without resurrecting old dimensions. Existing
  API hexagonal boundary tests passed. No persistence migration is required.
- Web Locator/localization/design run: 24 suites / 261 tests passed. Final focused
  circle/S-curve/group/localization run after shared group resizing and diameter
  normalization: 4 suites / 25 tests passed. Geometry covers 30/90/180/270/360-degree
  sweeps, exact radial axis endpoints, equal direct center distances including the
  closing pair, closed frame geometry and unit scale without ellipse stretching.
- API/web production builds, TypeScript, OpenAPI/browser generation and contract
  check passed; final web build includes all 4 shared design guards. Existing Vite
  bundle-size and Three.js CommonJS advisories remain.
- Playwright: 2 journeys passed (22.4s), English/light 1440px desktop and German/dark
  390px mobile. Verified explicit conversion, 360-degree closure, 1.2m outer radius,
  10cm requested center spacing, hidden total length, invalid drafts blocking save,
  retained motor choice, save/reload and no horizontal overflow. Inspected both
  responsive captures and 3D geometry under ignored `.railway/IOP-281/browser-results/`.
  Synthetic HTTP fixtures use the real production UI/WebGL renderer; no private
  scene changed. The temporary port 4281 preview was stopped after inspection.
- Moving circular controls to the top exposed duplicate sibling React keys with
  the existing transport editor; assigned distinct keys and verified single fields.
  Normalized diameter conversions consistently use the API's 0.3 width/vertical
  ratio, including a regression for height .059 at the exact body-height boundary.
- Review confirms domain-owned circle/count rules, application-owned transitions,
  shared group resizing, React-only drafts/guide and adapter-owned meshes. All profile
  lengths share scene-width units; groups retain drive assignments. Legacy scenes
  are unchanged until explicit conversion, and S-curves/BJ retain their controls.

Spacing fits whole counts and displays the resulting actual chord distance; radius
ends at the radially outer axial roller endpoint. Footprints are derived, with
scene bounds enforced during editing. Geometry remains provisional, not surveyed.
Read dependency stories were English; no translation-only edits were needed.
Documentation checks resolved 329 local links across the five changed documents;
IOP-281 identity and mirrored completion statuses agree. Whitespace checks passed.

Validated implementation: `50be132`. The owner subsequently approved integration
and publication; see the [publication record](IOP-281-publication-plan.md).
