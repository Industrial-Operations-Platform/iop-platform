# IOP-282/283 approved stack publication

Status: Planned; dependent on completed combined validation.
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
