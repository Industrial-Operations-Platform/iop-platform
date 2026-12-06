# IOP-257 — Owner-approved remote publication

Status: In progress. Authorized on 2026-12-06 by the owner's request to update
the remote, following the explicit offer to merge the story into `develop` and
push both branches to `origin` under ADR-0008 and the shared workflow.
Story branch: `feature/IOP-257-analysis-spatial-view`, created from `develop`;
continue it for publication evidence. Starting story head: `dd4f38d`.
[Permanent scope](../items/IOP-257-analysis-spatial-view.md).

## Steps and validation

1. Confirm a clean working tree, origin identity and branch ancestry. Fetch current
   remote refs and inspect any divergence before integration; preserve unrelated
   changes and review branches. No rebase, force push or branch deletion.
2. Record the authorization and commit this publication increment on the story.
   Merge that story into `develop` under the approved publication convention and
   push the story branch and `develop` to origin. Verify both remote object IDs.
3. Observe the existing develop validation/automatic delivery workflows. Record
   actual results and distinguish Git publication from CI/deployment. No manual
   deployment, environment change or private data operation is included.
4. Update the item/backlog and this evidence, check documentation links/statuses
   and Git whitespace, and move the finished plan to `completed/`. Publish any
   necessary documentation-only closure through the same approved branch sequence.

Existing implementation evidence: 615 API tests in the initial increment, 524 web
tests in the final interface increment, 26 architecture checks and 12 final browser
scenarios. The local machine has no Docker/PostgreSQL runtime; observe CI for the
added database scenario. Re-run checks when integration changes or failures justify
them. No implementation change is currently planned.

Pre-publication inspection: clean working tree; `origin` is the existing GitHub
IOP repository. Fetch succeeded. Local and remote `develop` both point to
`d3282a2`, which is the story's merge base. The story has four validated feature
commits through `dd4f38d`; no remote IOP-257 story ref exists yet. Integration needs
no conflict resolution or implementation changes.
