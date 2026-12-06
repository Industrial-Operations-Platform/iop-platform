# IOP-258 — Owner-approved publication

Status: Completed on 2026-12-06. The owner explicitly approved merging
`fix/IOP-258-equipment-dialog-position` into `develop` and pushing both branches
to `origin`, under [ADR-0008](../../architecture/adr/ADR-0008-story-branches.md).
Continue the existing story branch created from `develop`; implementation commit
`ce5b135` is validated and the initial working tree is clean.
[Permanent scope](../items/IOP-258-equipment-dialog-position.md).
[Implementation evidence](../completed/IOP-258-equipment-dialog-position-plan.md).

## Steps and validation

1. Fetch origin and verify ancestry, remote identity and absence of divergence.
   Integrate the reviewed story into `develop` without rewriting history.
2. Push both explicit branches atomically to origin and verify remote object IDs.
   Observe existing develop CI/delivery status; distinguish publication from
   confirmed deployment. No manual deployment or private-data operation.
3. Record actual evidence on the story, synchronize item/backlog, check document
   links, statuses and Git whitespace, and move this plan to completed. Commit
   the documentation closure and publish it through the same approved sequence.

Existing tests/build remain valid unless integration changes runtime files. No
additional implementation change, stage/master promotion or branch deletion.

## Evidence

- Fetch succeeded. Local and remote `develop` both started at `05e061e`; the
  story's merge base was that same commit, with no divergence or prior remote
  story branch. Conflict-free merge `052be35` integrated implementation `ce5b135`
  into `develop`; the resulting story/develop trees were identical.
- The atomic push succeeded. `git ls-remote` confirmed the remote story at
  `ce5b135281e46d6d0e69ad00ff41f82b3e3bf273` and remote `develop` at
  `052be3571a5dbc6a96befee4ac8c61216e8fb659`.
- [Develop validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47669372268)
  is in progress at publication closure. CI completion and automatic Railway
  delivery are not yet confirmed. No manual deployment or data operation ran.
- The documentation closure updates the item/backlog and links this evidence.
  It uses the same approved story-to-develop merge and atomic push sequence;
  verify both final remote refs after publication. Documentation links, IDs,
  statuses, staged secret hygiene and Git whitespace are checked before commit.
  No runtime file changed after the validated implementation; no test rerun was
  necessary. Preserve the story branch and leave the final working tree clean.
