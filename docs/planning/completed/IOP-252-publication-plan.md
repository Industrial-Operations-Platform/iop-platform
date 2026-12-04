# IOP-252 — Authorized remote publication

Completed. On 2026-12-04 the owner explicitly approves publishing
`feature/IOP-252-locator-physical-defaults`, merging it into `develop` and pushing
both branches to `origin`, following the preceding publication question.
[Context](../items/IOP-252-locator-physical-defaults.md).

1. Verify a clean story branch at `f52a662` and fetch origin. Confirm local and
   remote develop are `183d7a4`, with no intervening integration changes.
2. Merge the validated story into develop without rewriting history. Check that
   the integrated application tree equals the tested story tree, then push both
   branches and compare the actual remote tips.
3. Record publication evidence on the story branch, synchronize the item/backlog,
   archive this plan, validate changed links/whitespace/secret hygiene and commit.
   Merge that documentation increment into develop, publish both refs and verify
   final remote tips and a clean working tree.

Scope is Git publication and its planning evidence only. Existing evidence covers
134 Locator tests, 589 API tests, 34 browser scenarios, localization and the web
build. Do not repeat unchanged application tests unless integration changes code.
The independent exact-profile activation stays open; no private scene write,
deployment, stage/master promotion, history rewrite or branch deletion is included.

## Evidence

- The starting worktree was clean. Fetch confirmed local/remote develop both at
  `183d7a4`, with the three validated IOP-252 commits ending at `f52a662` awaiting
  publication. No concurrent integration or new application changes required
  additional tests.
- Conflict-free merge `60508d4` integrated the story. `git diff --exit-code`
  confirmed its complete tracked tree matched the validated story tree.
- `git push --atomic origin feature/IOP-252-locator-physical-defaults develop`
  succeeded. Independent `git ls-remote --heads` confirmed story `f52a662` and
  develop `60508d4` on origin. Both implementation and the editor/group follow-ups
  are published. This documentation increment records those verified tips; its
  commit is subsequently integrated and published using the same approved refs.
- Item/backlog now distinguish published code from the still-open exact-profile
  activation. Changed relative links, IDs/statuses, whitespace and indexed secret
  hygiene are checked before the evidence commit. No private data write,
  deployment, stage/master change or history rewrite occurred.
