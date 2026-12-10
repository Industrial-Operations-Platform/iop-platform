# IOP-280 — Save the stacked feature batch directive

Status: Completed; integrated into develop and published to origin.
Authorized by the owner's explicit workflow request.
Branch: `docs/IOP-280-stacked-feature-batches`, created from clean develop.
[Scope](../items/IOP-280-stacked-feature-batches.md).

## Steps and files

1. Update AGENTS.md navigation, shared workflow and Accepted ADR-0008 to record
   the owner-approved batch exception to the develop-only branch base rule.
2. Define per-story incremental review and final cumulative publication, preserving
   existing approval and completion conventions without intermediate pushes.
3. Check links, IDs, mirrored statuses and consistency; complete item/backlog,
   move this plan to completed, and create a local documentation commit.

Expected files: AGENTS.md, docs/planning/workflow.md, ADR-0008, backlog and IOP-280
item/plan. Documentation only; no runtime changes or new architectural pattern.

## Validation and evidence

- Reviewed the first-from-develop/subsequent-from-previous rule, per-story
  items/plans/commits and incremental review against recorded bases across all
  three guidance sources. The final head is cumulative and develop is published
  once with all stack branch refs in one atomic push after approval.
- The owner explicitly accepted this ADR-0008 workflow refinement. Existing
  unrelated-prerequisite, history-rewrite, stage/master and branch-deletion
  restrictions remain consistent. No new architecture decision is inferred.
- Checked local Markdown links, IOP-280 identity and mirrored completion states;
  whitespace validation passed. No runtime tests apply to this documentation-only
  change. Validated directive commit: `8b00acc`; the owner subsequently approved
  publication. See the [publication record](IOP-280-publication-plan.md).
