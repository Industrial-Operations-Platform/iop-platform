# IOP-273 approved publication

Status: In progress. Authorized explicitly by the owner on 2026-12-08.
Branch: `fix/IOP-273-locator-continuity`; implementation commit `fbf87d5`.

## Scope and steps

1. Verify the clean story checkout and refresh `origin` refs. Preserve unrelated
   work and the open PostgreSQL validation slice.
2. Update the item/backlog publication status, commit this documentation on the
   story, merge normally into current `develop` and push both refs to `origin`.
3. Verify published Git heads directly. Record the observed result, archive this
   plan, commit the closure on the story and publish its normal develop merge.
4. Finish on clean `develop` with local/origin heads equal and zero divergence.

Only publication documentation changes: this plan, the
[item](../items/IOP-273-locator-continuity.md) and backlog. Existing implementation
tests need no repetition. Check links, IDs/status consistency and whitespace.
Do not wait for or poll GitHub Actions/deployment, infer delivery success, promote
stage/master, force-push, rewrite history or delete branches.
