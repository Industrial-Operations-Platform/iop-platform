# IOP-284/285 — Stack publication

Status: Completed publication preparation. The owner explicitly authorized merging and pushing both
filter/date functions on 2026-12-11, requested a clean local tree and instructed
the agent not to wait for GitHub Actions.

Branch: `feature/IOP-285-date-timeline` at `142f094`, containing the validated
`fix/IOP-284-explicit-filter-application` head `feb6332`. Local and remote develop
both start at `111e632`; neither story branch exists on origin yet.

## Changes and steps

1. Close publication documentation for [IOP-284](../items/IOP-284-explicit-filter-application.md)
   and [IOP-285](../items/IOP-285-date-timeline.md), including both execution plans
   and backlog statuses. Commit only that closure on the final story branch.
2. Verify the first story is an ancestor of the final story, then merge the final
   cumulative head into develop with an explicit merge commit containing both
   functions. Preserve both story branches and their separate feature commits.
3. Publish both story refs and develop to origin in one atomic push. Verify the
   remote heads directly, and finish clean on synchronized develop.

## Validation

Reuse the unchanged validated code: 677 web tests, 660 API tests, nine browser
scenarios, web build/design and browser contract passed. Check documentation links,
Git diff whitespace, ancestry and equality of the integrated tree with the final
story tree. Verify published refs without querying GitHub Actions or deployment.
No stage/master promotion, branch deletion or history rewrite is authorized.


## Publication record

The first story is confirmed as an ancestor of the final story. The publication
closure is a documentation-only commit on the final story branch, preserving
functional heads feb6332 and 142f094. The owner-approved operation merges that
cumulative closure into develop and publishes the following refs atomically:

- refs/heads/fix/IOP-284-explicit-filter-application
- refs/heads/feature/IOP-285-date-timeline
- refs/heads/develop

Verify both story heads against their local refs and the develop merge head with
git ls-remote --heads origin, then compare local develop and origin/develop.
The session reports the resulting merge hash and direct remote-ref verification.
CI and deployment are deliberately outside this publication verification.
