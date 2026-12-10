# IOP-282/283 approved stack publication

Status: Completed; both story branches and develop published to origin.
Final branch: `fix/IOP-283-circular-curve-ci`, based on
`feature/IOP-282-bj-full-angle-range` at `c2a6ca7`.
[CI correction scope](../items/IOP-283-circular-curve-ci.md) and
[BJ scope](../items/IOP-282-bj-full-angle-range.md).

Owner approval (2026-12-10): publish the BJ range change after correcting the
latest failed develop validation so it can proceed to Railway. Apply the saved
stack convention: one final atomic push of both story branches and develop.

1. Complete validation and record actual results; commit the test correction and
   documentation closure on the final story branch, preserving the BJ review head.
2. Fetch origin and verify develop ancestry. Integrate only the complete validated
   stack without rebasing, squashing or promoting stage/master.
3. Push both story refs and develop atomically to origin. Verify remote heads
   directly, and finish clean on local/tracking/remote synchronized develop.
4. Do not wait for or poll the new Actions/deployment run. Report publication and
   local evidence separately from unverified hosted CI/Railway results.

## Publication evidence

- The combined validation completed successfully; see the
  [execution record](IOP-283-circular-curve-ci-plan.md). BJ implementation is
  `c2a6ca7`; browser correction is `ad6d4ef`.
- Origin/develop remained at `c2c1c0f4ea52b7c3abf60cbfb3108fc5f1d18674`, an
  ancestor of the final story. Integration uses a fast-forward without rewriting
  either review branch. Documentation closure is committed on the final branch.
- One atomic push publishes `feature/IOP-282-bj-full-angle-range`,
  `fix/IOP-283-circular-curve-ci` and `develop`. Direct remote-head comparisons and
  clean synchronized develop checks verify Git publication. No new Actions or
  hosted Railway outcome is asserted.
- Documentation checks resolved 301 local links across six closure documents;
  mirrored statuses and IDs agree. Whitespace and bounded secret checks passed
  across all 17 files in the final stack delta.
