# IOP-252 — Exact roller profile activation

Planned; depends on a compatible published build. The owner's original request
already authorizes the preliminary dimensions and selected-scene correction.
No additional data-edit approval is required within that scope; code publication
and any explicit deployment remain separate owner-controlled steps.

[Context](../items/IOP-252-locator-physical-defaults.md) and
[completed implementation](../completed/IOP-252-locator-physical-defaults-plan.md).
The later [editor-control refinement](../completed/IOP-252-editor-controls-plan.md)
also remains validated locally on this branch; it changes no private scene data.
Continue `feature/IOP-252-locator-physical-defaults` for evidence and any necessary
bounded fix, preserving unrelated stories. Private artifacts are under ignored
`.railway/IOP-252/`; do not copy coordinates, scope IDs or source geometry into Git.

1. Verify that the current development build admits `rollerDimensions` and exposes
   the prepared scoped `templateDefaults`. Do not bypass validation or deploy code
   merely to enable a data save without the appropriate publication authority.
2. Reread the exact scene/revision 3 and selected roller section; compare content
   with `correction-applied.json`. Stop on concurrent changes rather than restoring
   an old snapshot over the owner's manual work.
3. Use Administrator Locator.save with expected revision 3 to add only the privately
   prepared 0.05 m diameter/0.45 m axial-length profile. Preserve 166 component
   identities, all unrelated data, source reference/scale and unassigned groups.
4. Verify the next revision and retained history, exact profile values and unchanged
   165 other components. Inspect actual viewing/editing and keep before/after
   evidence private. Complete the item/backlog and archive this plan only after
   these dependent checks pass; commit evidence on the story branch.
