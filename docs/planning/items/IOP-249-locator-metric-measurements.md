# IOP-249 — Metric references and component measurements

Status: In progress for drawing-frame calibration; metric controls and the
approximate-width follow-up are complete locally, with integration/publication approved.
Authorized by the owner's 2026-12-02 request for consistent
Locator measurements in metres, displaying centimetres below 0.4 m, following
the conveyor resizing discussion.

## Scope and acceptance

- [x] An Administrator can define a scene's metric scale from its full width or
  the known length of an existing component. Existing scenes remain unscaled
  until an explicit reference is supplied; no plant dimensions are invented.
- [x] Component length, width, height and elevation use labelled metric inputs
  when scale is available. Values below 0.4 m display in cm; values at/above it
  display in m. Editing does not change units midway through typing.
- [x] All axes share one physical conversion consistent with rendered scene
  proportions. Group movement/elevation and a visible scale reference use it.
  Individual edits retain identity/links and follow existing revision safeguards.
- [x] Scale is revision-bound and survives save/reload. Old snapshots and clients
  retain their normalized coordinate semantics. Changing scale preserves geometry
  and marks affected physical interpretation provisional.
- [x] Validate conversions, formatting threshold, input bounds, old/new snapshot
  compatibility, persistence, permissions and desktop/mobile English/German UI.

Reuse [IOP-248](IOP-248-locator-component-editing.md),
[IOP-078](IOP-078-normalized-map-coordinates.md) and Accepted ADR-0011/0032/0037.
This adds optional scene metadata within the existing Locator revision model;
there is no new storage or architectural pattern. Physical survey, private model
activation and publication are separate. Schematic templates remain provisional.

[Execution evidence](../completed/IOP-249-locator-metric-measurements-plan.md).

## Approximate belt-width follow-up

The owner supplies an approximate 0.52 m transverse belt width and requests
estimated conveyor lengths and other sizes from that reference.

- [x] Use a straight conveyor width, with aspect-ratio-correct conversions, to
  estimate the scene scale and all component dimensions without changing geometry.
- [x] Keep the supplied assumption in scoped configuration; show m/cm immediately
  for eligible unscaled scenes and explicitly identify estimated dimensions.
- [x] Preserve existing reference scales and persist estimate provenance only
  through the usual scene revision save. Prepare private current-scene estimates
  and verify the configured development reference without overwriting scenes.

[Follow-up evidence](../completed/IOP-249-conveyor-width-estimate-plan.md).

## Drawing-frame follow-up

The owner supplies an A0/1:100 title block and asks to use the drawing frame to
improve model dimensions, assuming the other photos also use 1:100.

- [ ] Establish the full sheet/frame and each crop's relation to it; map the
  reference to the relevant Locator scene before calculating metric extents.
- [ ] Validate the revised dimensions and source provenance without treating
  unframed HMI captures as complete A0 sheets or inferring surveyed heights.

The complete drawing/frame or equivalent crop-to-sheet mapping is pending.
[Active calibration execution](../active/IOP-249-drawing-frame-calibration-plan.md).

On 2026-12-02 the owner approved the pending story/develop publication sequence.
[Publication execution](../active/IOP-249-publication-plan.md). The remaining
drawing-frame input and validation stay open independently of code publication.
