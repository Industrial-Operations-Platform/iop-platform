# IOP-265 — Owner-approved develop publication

Status: Completed publication on 2026-12-07; CI/delivery verification delegated
to the owner. Explicit owner authorization: publish current
updates to remote develop and leave the primary checkout on develop; do not wait
for GitHub Actions because the owner will report errors.
Branch: `feature/IOP-265-spatial-activity-surfaces`; implementation `b2131df`.
[Item](../items/IOP-265-spatial-activity-surfaces.md) ·
[Local validation](../completed/IOP-265-spatial-activity-surfaces-plan.md).

## Steps and validation

1. Fetch origin and inspect local/remote refs and pending changes. The initial
   develop/origin/develop is `005bf82`. Preserve other review branches/worktrees.
   The pending IOP-262 publication evidence is closed independently on
   `docs/IOP-262-publication-closure`, committed as `5bd306c` and integrated into
   develop before this story; it changes documentation only.
2. Commit this authorization on the story, merge normally into develop and confirm
   the integrated application matches validated implementation `b2131df`. Reuse its
   565 web tests, 26 architecture checks, build and 53 browser scenarios when no
   application files change during integration.
3. Push develop, the IOP-265 story and the IOP-262 documentation closure branch to
   origin atomically. Read back exact remote heads and check zero divergence.
   Do not wait for or claim GitHub Actions or automatic Railway delivery success.
4. Record publication results, synchronize IOP-265 item/backlog and implementation
   evidence, archive this plan and commit on the story. Merge/push the documentation
   closure under the same authorization. Leave the primary checkout clean on
   develop, matching origin/develop. No stage/master promotion, force push,
   history rewrite, branch deletion or manual deployment is authorized.

Expected files: this plan, IOP-265 item/backlog and completed implementation plan.
Check documentation links/statuses, whitespace and changed-file secret hygiene.
Source, API, schema, mapping and installed/private data remain unchanged in this
publication slice. CI/delivery verification is explicitly delegated to the owner.

## Verified publication and closure

- Documentation commit `61580d7` retains validated implementation `b2131df`.
  Conflict-free merge `356e360` integrates the story after the independent
  IOP-262 documentation merge `594edbe`. Comparison of `apps`, `infra`, `scripts`,
  package manifests/lockfile and `config` against `b2131df` is empty; the local
  implementation validation remains applicable without repeating unchanged tests.
- Atomic publication succeeded for develop, the IOP-265 story and the IOP-262
  documentation branch. Independent server readback confirmed develop
  `356e3600c85ff51950aa6c79d84fdf85f27854a4`, story
  `61580d732697e378261a8a30a6c1ea5ef741004a` and documentation closure
  `5bd306c3092e1c360961ba94b890164444c051c1`. Develop and story each had zero
  ahead/behind divergence and the working tree was clean after this publication.
- This documentation closure synchronizes the item/backlog and implementation
  evidence and archives the plan. Commit it on the story, merge into develop and
  publish both refs under the same authorization, then verify server refs,
  divergence and the clean primary develop checkout. No GitHub Actions or Railway
  status is polled or claimed; the owner will report any remote failures.
