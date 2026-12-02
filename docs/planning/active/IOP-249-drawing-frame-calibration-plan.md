# IOP-249 — Drawing-frame calibration

In progress; reference mapping input pending. On 2026-12-02 the owner supplied
an A0/1:100 title-block crop, a drawing-frame crop and a model-view screenshot,
requesting more accurate model dimensions from the sheet/frame and assuming the
other supplied photos also use 1:100. Continue on
`feature/IOP-249-locator-metric-measurements` at `e2b50a2`.
[Permanent scope](../items/IOP-249-locator-metric-measurements.md).

## Scope and steps

1. Establish the complete sheet dimensions, orientation, frame/paper margins and
   source pixel extent. Determine whether each reference is a full sheet or a
   crop and map the requested model scene to the drawing. Record the owner's
   1:100 statement as an assumption; it does not establish a physical survey.
2. Once the full sheet/frame or equivalent crop-to-sheet pixel relation is
   available, calculate the corresponding image-local metric span. Compare X/Y
   scale, resizing and distortion before applying it. The title-block frame and
   the model viewer's generated grid are different references.
3. Prepare a private per-scene dimension preview; preserve geometry, links,
   manual scale and revision safeguards. Record source/method and retain
   provisional heights: a plan view alone does not establish vertical dimensions.
   Update only confirmed mappings through the existing Locator revision boundary.

## Findings and validation

- The title block visibly states A0 and 1:100. A0 is 1189 by 841 mm in landscape
  orientation ([manufacturer paper-size reference](https://support.hp.com/us-en/document/bpq04022)).
  At 1:100, that complete paper extent represents 118.9 by 84.1 m. One paper
  centimetre represents one real metre; the earlier assumed 0.52 m belt would be
  5.2 mm wide on the paper. These are calculated conversions, not measured lengths.
- Sheet/frame layout is separate from format size; see
  [ISO 5457](https://www.iso.org/standard/29017.html). An inner frame must use its
  actual printable extent/margins, rather than the complete paper dimensions.
- Current private inputs contain 72 HMI PNGs, approximately 1755–1764 by 925–940 px
  (plus a 1734 by 847 px view). An inspected source contains independent schematic
  equipment, without an A0 frame. The complete CAD/PDF sheet corresponding to the
  new crops was not found among current reference/transfer inputs. These PNG
  extents cannot be interpreted as complete A0 sheets from the title block alone.
- Asked whether the new images are complete sheets or crops. Need the original
  complete sheet/PDF, or its full pixel extent and each crop's coordinates, plus
  the correspondence to the model area if it is not explicit in the source.
  Existing approximate-width configuration and scene data remain unchanged.

## Closure criteria

Keep this execution active and IOP-249 open until the frame/crop mapping is supplied
and the resulting dimensions are validated. Commit this documentation increment
after checking links/IDs/statuses; no implementation test is needed for this
read-only assessment. No global A0 assumption or new calibration is performed
while the source mapping is unresolved. On 2026-12-02 the owner separately
approved publishing the completed metric controls and width estimate with this
open calibration context; see the [verified publication](../completed/IOP-249-publication-plan.md).
This does not supply the missing drawing or authorize a manual deployment.
