# IOP-286 — Publication and deployment retry

Status: Completed publication preparation. The owner approved the named publication and deployment
retry on 2026-12-11. [Item](../items/IOP-286-date-summary-ci.md).
Branch: `fix/IOP-286-date-summary-ci` at `0f14da7`, based on develop `92bac82`.
Remote develop remains at that base; the correction branch is not yet published.

## Steps and validation

1. Close publication documentation in the item, execution plan and backlog; commit
   that documentation on the correction branch. No product/test changes.
2. Merge the final correction head into develop, retaining the review branch.
   Confirm the merged tree equals the final story tree and reuse the already
   passed 206 browser scenarios, 660 API tests and production build/design checks.
3. Push the story branch and develop to origin atomically. Verify remote heads
   directly and leave the primary checkout clean on synchronized develop.
4. Dispatch `validation.yml` on develop with `deploy=true`, using the existing
   GitHub credential without exposing it. Check the dispatch acknowledgement;
   do not wait for or poll the new Actions run or claim successful deployment.

The test-only push is validation-only under IOP-225; explicit manual dispatch is
the authorized retry of delivery skipped by the failed previous run. No workflow
policy change, stage/master promotion or branch deletion is included.

## Record

The final publication includes correction 0f14da7 and its documentation closure.
Publish refs/heads/fix/IOP-286-date-summary-ci and refs/heads/develop together.
Compare remote and local heads directly, then verify the dispatch acknowledgement.
The session reports the integration hash and acknowledgement; Actions/deployment
completion remains outside this requested verification.
