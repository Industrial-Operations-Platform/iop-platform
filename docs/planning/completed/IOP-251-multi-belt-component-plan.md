# IOP-251 — Configurable multi-belt component

Completed local implementation. The owner's 2026-12-06 follow-up requests an MB / Multibelt Junction
(DOTM) component in the 3D design, with editable belt width and count, using the
attached image as a visual reference.
[Permanent context](../items/IOP-251-locator-component-categories.md).
Continue `feature/IOP-251-component-type-catalog` at clean `567332d`, originally
created from develop `f853df5`. This extends the same unmerged story; no integration,
publication or deployment is inferred from the follow-up.

## Changes and steps

1. Add a generic multi-belt geometry kind to the existing transport/belt taxonomy,
   API templates and generated contracts. Keep MB/vendor labels as scoped catalog
   data. Update the private prepared import's relevant definition without changing
   any installed catalog, saved scene or source evidence automatically.
2. Store optional per-component belt count and individual width in existing scene
   snapshots. Validate finite dimensions/count/fit in the API. Preserve settings
   through legacy omission and duplication; remove incompatible metadata on kind
   conversion. Reuse current authorization, optimistic saves and revision storage.
3. Add pure layout/editing rules, metric/schematic controls and a separate Three.js
   adapter for evenly spaced parallel belts and their common frame. Preserve
   total footprint, editable body dimensions, identity, links and selection. Width
   of each belt is transverse; total module width remains independently editable.
4. Test admission/fit, count boundaries, conversions, old/new saves, renderer
   geometry/picking and desktop/mobile add/edit/save/reload. Synchronize operator
   and data-model docs, item/backlog and evidence; commit the validated increment.

Expected files: existing Locator API domain/application/host contracts; web Locator
domain/application/React/Three adapters and localization; focused API/web/browser
tests; generated contracts; relevant docs and this plan. No new database migration,
module boundary or architecture pattern: reuse Accepted ADR-0032/0037. The referenced
IOP-249/250/251 stories are already English; no translation-only changes are needed.

## Validation and evidence

- API `npm.cmd test --workspace @iop/api`: 62 suites / 631 tests passed, including
  architecture boundaries, multi-belt admission, immutable revisions, legacy
  omission, preserved-layout revalidation and conversion to other kinds.
- Focused web Locator/localization/design checks: 16 suites / 157 tests passed.
  Seven new tests cover draft fit/order, metric and schematic widths, identity,
  duplication/conversion, defaults and real Three.js geometry at 1/4/32 belts.
  Solid surfaces are pickable; gaps remain open and geometry fits its footprint.
- API build/OpenAPI generation, generated browser bindings, contract check and web
  production build passed. The build includes TypeScript and four design guards;
  the existing Vite large-chunk advisory remains.
- Two final Playwright journeys passed (19.2 s), English/light 1440x1000 and
  German/dark 390x844: add the template, reject an oversized 32-belt draft, edit
  seven belts at 4 cm, retain a 52 cm module width, set 3 m length, save and reload.
  Both controls and 3D captures were visually inspected in ignored test-results.
  Used the established ignored direct-server config; elevated execution permitted
  automatic cleanup of its own temporary servers under Windows.
- Private prepared source data retains all 123 original code/name rows. MB BJ now
  explicitly selects multi-belt geometry; a separate owner-supplied MB definition
  retains the requested English/German labels. The combined private import contains
  124 distinct codes, all admitted by compiled API validation. No installed catalog
  or scene was changed. Private data remains under ignored local storage.
- Clean-code review: pure layout/editing functions and API admission own the rules;
  React owns input state; Three.js owns instanced loop/frame presentation. Oversized
  draft edits remain correctable in either order and cannot save. No SQL/schema,
  authorization, canonical identity or architectural boundary change is introduced.
  The parent container-suite limitation remains; it was not repeated because this
  increment adds snapshot metadata without changing persistence infrastructure.
- Documentation checks resolved 313 relative links across six changed documents.
  Staged whitespace checks passed; the repository's secret rules found no findings
  in all 1,692 indexed files using batched Git blob reads. Private import artifacts
  remain ignored.

## Closure

The item/backlog/parent active plan retain In progress for publication and installed
activation. Operator and data-model documentation describe layout units, fit,
defaults and backward compatibility. Move this finished slice to completed/, check
links/whitespace/secrets and commit locally. Request publication approval for the
existing story branch and develop to origin; no merge, push or deployment has been
authorized by the component request.
