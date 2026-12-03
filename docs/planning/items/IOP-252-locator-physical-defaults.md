# IOP-252 — Physical template defaults and preliminary roller alignment

Status: In progress; implementation validated locally and preliminary diagonal
correction saved; exact profile activation awaits a compatible build.
Owner request on 2026-12-03 supplies approximate conveyor
transport height of 0.65 m and some motor rollers with 0.05 m diameter and 0.45 m
axial length. Closely spaced transverse motor blocks in the supplied Zuführung VR
image identify roller transport; the owner authorizes preliminary corrections and
will refine exceptions manually.

## Acceptance

- [x] Keep installation-specific reference dimensions in scoped configuration.
  New belt/roller templates use practical metric dimensions when a scene scale is
  available. Preserve unconfigured installations, existing geometry and explicit
  scale decisions. All initial dimensions remain editable and provisional.
- [x] Support per-section roller diameter and axial length, retaining manual
  independent drive groups/motor choices, curves, save/reload and legacy clients.
  Distinguish transport surface height from component body height/elevation.
- [x] Inspect current Zuführung VR reference and revision, prepare a bounded
  before/after correction for the identified diagonal roller run, and apply it
  through the authorized Administrator Locator boundary with an optimistic
  revision check. Preserve unrelated components, source provenance and linked
  identities; do not classify every motor block or convert other scenes.
- [x] Verify configuration/schema compatibility, metric conversions, geometry,
  editing and actual desktop/mobile presentation. Retain private before/after
  evidence and document what was applied versus prepared.

- [ ] After a compatible build is available, apply the prepared exact roller
  profile to the unchanged reviewed section through the normal revision boundary
  and verify it. The current development build rejects that new optional field;
  its existing admission was retained. No deployment or field bypass is implied.

Reuse [IOP-249](IOP-249-locator-metric-measurements.md),
[IOP-250](IOP-250-locator-rollers-photoeyes.md) and Accepted ADR-0032/0037.
The pending IOP-249 drawing calibration and IOP-219 activation remain independent.
These approximate references do not establish survey evidence. No code publication,
deployment, plant control or broad scene rewrite is authorized by this request.

[Implementation and preliminary-correction evidence](../completed/IOP-252-locator-physical-defaults-plan.md).
[Remaining profile activation](../active/IOP-252-roller-profile-activation-plan.md).
