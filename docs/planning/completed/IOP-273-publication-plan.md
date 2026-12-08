# IOP-273 approved publication

Status: Completed Git publication on 2026-12-08.
Authorized explicitly by the owner on 2026-12-08.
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

## Verified publication and documentation closure

Implementation `fbf87d5` and authorization documentation `117c676` were merged
normally into develop as `a4baa11`, without conflicts. Atomic push succeeded.
Independent `git ls-remote --heads origin` readback verified:

- `develop`: `a4baa1161ddf283a69751c3366f733a6c1baead4`.
- `fix/IOP-273-locator-continuity`: `117c676dd5c8d189a721b56d7aaab2fad4dbefe8`.

The checkout was clean before returning to the story for this closure. All 282
relative links in the initial publication documents resolved and whitespace checks
passed. Archive this publication record and publish its normal develop merge under
the same owner authorization; verify final heads, clean develop and zero divergence
afterward. No implementation changes or repeated application tests are required.

The item remains open for its separately recorded disposable PostgreSQL validation.
GitHub Actions and automatic delivery were neither awaited nor polled; no CI or
deployment success is claimed. No other branch promotion or deletion was performed.
