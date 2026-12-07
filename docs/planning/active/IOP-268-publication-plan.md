# IOP-268 — Approved develop publication

Status: In progress. Owner authorization on 2026-12-07: integrate this increment
into local develop and origin/develop; do not wait for remote checks. The owner
will report any remote failure. Approval includes pushing the story and develop.
Story: `fix/IOP-268-unique-equipment-placement`; implementation `a9d7651`.
[Item](../items/IOP-268-unique-equipment-placement.md) ·
[Local evidence](IOP-268-unique-equipment-placement-plan.md).

## Steps and validation

1. Fetch origin, verify clean refs and use the isolated ignored worktree
   `tmp/worktrees/IOP-268-publication`, preserving the primary IOP-269 checkout.
   Local/remote develop both start at `31ee743`, the exact story base.
2. Commit this authorization on the story, merge normally into develop, and
   verify integrated application files match validated implementation `a9d7651`.
   Reuse its recorded tests when integration changes no application files.
3. Push the story and develop atomically to origin; read back both server heads.
   Synchronize item/backlog and local evidence, archive this publication plan,
   commit that closure on the story, merge and publish both refs under the same
   approval. Verify zero divergence and clean task worktrees.

Expected edits: this plan, IOP-268 item/backlog and implementation evidence.
Check relative links, status consistency, whitespace and bounded secret hygiene.
Keep the implementation plan active while real PostgreSQL validation remains
unverified. No new code, stage/master promotion, force push, history rewrite,
branch deletion, private-data edits or manual deployment. Do not poll remote CI
or automatic delivery; publication verification is limited to Git refs.
