# IOP-268 — Approved develop publication

Status: Completed Git publication on 2026-12-07. Owner authorization: integrate this increment
into local develop and origin/develop; do not wait for remote checks. The owner
will report any remote failure. Approval includes pushing the story and develop.
Story: `fix/IOP-268-unique-equipment-placement`; implementation `a9d7651`.
[Item](../items/IOP-268-unique-equipment-placement.md) ·
[Local evidence](../active/IOP-268-unique-equipment-placement-plan.md).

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

## Verified outcome

- Fetch confirmed local/remote develop at `31ee743`, the exact implementation
  base. Authorization commit `4431353` and conflict-free merge `75f954a` integrated
  the increment. The full merge tree matches the story; application/configuration
  files match validated implementation `a9d7651`, so its local evidence applies.
- Atomic push succeeded; independent server-head readback confirmed develop
  `75f954a3721e5e13f969f0361b5efc61f6f157fd` and story
  `4431353db808e9e5dfdb2c45e8431024cc54844b`, both tracking origin.
- This documentation closure synchronizes publication status and archives this
  plan. Commit it on the story, merge and push both refs under the same approval;
  verify final server heads, zero divergence and clean task worktrees afterward.
  Check documentation links, status consistency, whitespace and bounded secrets.
- Implementation/real PostgreSQL validation remains open in the active plan.
  The owner explicitly takes remote-result follow-up; no CI or automatic delivery
  status was polled or claimed successful. The primary IOP-269 checkout and other
  review branches/worktrees remain untouched.
