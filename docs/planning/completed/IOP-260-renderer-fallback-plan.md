# IOP-260 — Mobile renderer fallback correction

Status: Completed on 2026-12-07. Authorized by the owner's failed-validation report,
continuing the approved IOP-260 develop/origin publication request.
Branch: `fix/IOP-260-renderer-fallback`, created from clean synchronized develop `952489c`.
[Item](../items/IOP-260-sensor-metric-highlights.md).

## Scope and steps

1. Reproduce the [failed full validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47716379995)
   on `4c950fe`: the mobile Administrator reference fallback has zero visible area
   after WebGL context loss. The subsequent documentation-only run skipped the full
   platform job; it does not resolve the failure. API 632, web 541 and database 348
   tests passed; 185 of 186 browser scenarios passed.
2. Inspect computed bounds/styles before correction. Keep the hidden canvas wrapper
   out of the editor flex layout and preserve visible fallback space on mobile.
   Reuse existing React/CSS adapters and identity; no boundary or API changes.
3. Strengthen the context-loss regression to verify hidden canvas space, visible
   reference dimensions and recovery to the ordinary viewer. Preserve private
   reference access rules and the working hover/selection behavior.
4. Verify focused desktop/mobile cases, the complete web/browser suite and build.
   Record evidence, commit the correction, integrate/publish under the existing
   IOP-260 remote-update authorization, and observe the full remote validation.
   Archive this plan and synchronize item/backlog with actual results.

Expected files: Locator React `locator.css` and `SceneViewport.tsx` only if required;
`apps/web/e2e/locator-resources.spec.ts`, relevant lifecycle tests and IOP-260 planning
files. No unrelated historical CI fixes, workflow bypasses, data changes or manual
deployment. Existing worktrees and review branches remain intact.

## Validation

First run the exact failing browser case against the existing build, then repeat
against the correction. Inspect actual desktop/mobile fallback screenshots. Run
web tests/build and all 186 browser scenarios with the native synthetic fixture
server. Local database integration is unavailable; the remote full platform job
must confirm database/container checks. Check documentation links/statuses and
whitespace; leave develop clean and synchronized after approved publication.

## Verified evidence and publication

- Reproduced the exact mobile failure before the fix. Computed styles showed the
  `hidden` canvas wrapper still displayed as flex with height 112px, while the
  fallback image height was zero. Restricting the editor flex rule to wrappers
  without `hidden` removes that reserved space.
- The strengthened desktop/mobile context-loss and recovery scenarios both pass.
  The regression now checks zero hidden-wrapper height and a loaded, visible
  fallback image; it keeps all private-reference and editor-exit checks.
- Production build/design guards and all 78 web suites / 541 tests pass.
- All 186 local browser scenarios were verified: 167 passed initially; the other
  19 were blocked only by Windows sandbox EPERM at existing `/tmp` screenshot
  paths and passed when rerun with artifact-write permission. No unrelated tests
  were changed. Desktop/mobile fallback screenshots were visually inspected;
  evidence is retained under ignored `tmp/IOP-260-fallback-evidence/`.
- Correction commit `f17c54b` was merged without conflicts as `3844283` and the
  correction branch/develop were published atomically. Their application trees
  match exactly. Task-owned native fixture and preview servers were stopped.
- [Full GitHub validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47718632877)
  completed successfully for `38442832d20b262b3229fbdc1b33a222bef4fd33`:
  API 632, web 541, database 348 and browser 186 tests passed, alongside repository
  guards and unit checks. All four container builds and the synthetic Railway image
  checks (migrations, combined web/API, secure login, required password change and
  non-root runtime) passed. The existing automatic Railway delivery and live-access
  verification job also succeeded; no manual deployment was performed.
- This result supersedes the failed runtime run on `4c950fe`; the intermediate
  documentation-only green run was never treated as full validation evidence.

## Closure

Item/backlog status is synchronized and this plan is archived. Publish this
documentation-only closure on the correction branch and develop under the existing
authorization, verify final remote refs and leave the primary develop checkout clean.
