# IOP-256 — Develop CI and Railway delivery recovery

Status: In progress. The owner reported that develop validation failed and Railway
was not updated, and requested correction through that report. This continues the
approved publication and authorizes necessary delivery recovery and verification.
Story branch: `fix/IOP-256-railway-delivery`, from develop `7bf6e38` after fetching
origin and confirming no divergence. The prior feature evidence remains in
[the completed implementation record](../completed/IOP-256-saved-equipment-searches-plan.md).
Scope: [permanent item](../items/IOP-256-saved-equipment-searches.md).

## Steps and boundaries

1. Inspect failed develop run
   [47404351504](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47404351504),
   identify the failing assertion/environment condition, and reproduce the relevant
   check before choosing the smallest correction. The validation job failed;
   Railway was skipped. No failure cause is assumed from the earlier successful
   story run.
2. Record affected implementation/test files here before changing them. Preserve
   existing test intent, safety/authorization checks and develop-only hosted CI.
   Do not suppress a real failure or add unrelated cleanup. If evidence proves
   an isolated transient test failure, rerun the failed job without a code change.
3. Run relevant local checks, commit coherent fixes and synchronize item/backlog
   with actual delivery state. Continue the owner's approved merge/push to develop;
   the current request also asks to complete the blocked Railway update.
4. Monitor develop validation through deployment, inspect failures and verify the
   exact served revision over HTTPS using the existing deployment tooling. Preserve
   remote data, existing backup safeguards, credentials and service configuration.
   No reset/re-import, stage/master promotion or history rewrite is included.
5. Record evidence, update statuses and archive this recovery plan only after the
   requested delivery has been verified. Retain the review branch.

Expected files initially: this plan, IOP-256 context/backlog and the specific failed
test/use case identified by CI evidence. Existing scoped module boundaries and
the Railway guide/IOP-225 deployment policy apply; no new architecture is planned.

## Diagnosis and bounded recovery

The develop run passed 607 API, 511 web, 344 PostgreSQL tests and 173/174 browser
scenarios. Only `locator-resources.spec.ts`'s desktop English fixed-action viewport
assertion failed after applying a reference image (line 105, viewport ratio 0).
The same product tree passed all 174 browser scenarios in the preceding story run.
Three focused local repetitions on unchanged code pass (2.4–2.6 seconds each).
No implementation defect has yet been reproduced. Retry the failed GitHub job
once with the original checks and exact develop revision; if the same assertion
fails again, investigate/correct that positional race before another publication.
Do not change viewport expectations, add blanket retries or alter CI policy.

Before the gated deployment, follow the Railway guide's current-database backup
requirement using the already configured development project and SSH identity.
The existing private backup helper requires local Docker for restore verification,
which is unavailable here. A task-private helper may export a protected custom
archive and use remote `pg_restore --file=-` (without a database connection) to
inspect its publication COPY rows and verify imported-month counts. Compare
read-only pre/post-export source counts, retain SHA-256/private manifests, and
report this as archive/month verification, not a full isolated restore. Never
restore into or reset the active database. Helpers/artifacts stay ignored under
`tmp/iop256/` and `.railway/backups/`.

Automatic review rejected the local database export because CI/deployment
authorization did not cover transferring private database contents to this local
destination. The export was not executed; an explicit permission question was
presented. Continue unaffected CI work. Railway's native volume-backup API offers
a safer alternative: keep the backup within the already configured development
project/environment, without downloading database contents. Read-only inspection
verified the database volume against the configured service/environment and found
no existing native backups. Use one named native pre-update backup and verify its
metadata before deployment; do not retry the rejected export or restore anything.
This supersedes the planned local archive while leaving that optional copy
unapproved. Native backup behavior: [Railway backup guide](https://docs.railway.com/volumes/backups).

The native-backup creation returned a provider CLI error; no success was assumed
and no blind mutation retry was made. The owner then explicitly selected
"Authorize private copy and continue" for the local database backup question.
This authorizes the protected `.railway/backups/` export and month verification
described above. Continue with that concrete local backup; do not request this
permission again. Retain the approval and automatic-review history in the evidence.

The explicitly authorized local export completed successfully. Its protected,
ignored archive has a valid custom PostgreSQL header and SHA-256 manifest.
Publication COPY data extracted using `pg_restore --file=-` matches all currently
imported months/counts; source table counts before/after export are unchanged.
Exact paths, counts and private manifests remain outside Git. No isolated restore
was performed because local Docker is unavailable; no active database was restored
or reset. This completes the pre-update backup prerequisite.

The bounded rerun again passed API/web/PostgreSQL and 173 browser scenarios but
failed the same desktop Locator assertion. No further unchanged rerun is planned.
Before a product change, instrument only that browser scenario's failed assertion
with geometry/screenshot evidence in `apps/web/e2e/locator-resources.spec.ts`.
Temporarily enable the existing workflow's manual guard on this exact fix ref and
run a repeated focused Chromium diagnostic there (deployment remains develop-only).
Restore both temporary workflow changes before merging; normal develop validation
remains full and unmodified. Any production change must be justified by the captured
geometry and tested against the original viewport/stability assertions.

The first isolated Linux diagnostic passed with tracing enabled. Because tracing
changes timing from the failed full run, the next diagnostic keeps traces off,
matching normal CI, and repeats the exact desktop scenario 20 times. Failure-only
geometry/screenshot collection does not change the successful interaction path.

The trace-off Linux diagnostic reproduced 14 failures in 20 repetitions. The
failure screenshot shows the outer page at its top, the editor beginning below
the heading, and the fixed-height editor footer below the viewport. It is not
merely a hidden icon or missing button. The successful editor has the same bounded
height after the page is aligned with the editor. Capture passive scroll/focus/image
load events plus failure geometry (explicit JSON file/log, as the dot reporter
does not retain body-only attachments) in five further focused runs to locate the
outer-page jump. No product/layout change is assumed before that evidence.

The screenshot localizes the symptom to an outer-document jump rather than an
oversized editor track. Test a narrowly scoped browser scroll-anchoring correction
in `apps/web/src/features/asset-locator/adapters/react/locator.css`: exclude the
live editor subtree from automatic scroll-anchor selection while retaining the
existing explicit editor alignment and internal tool scrolling. This is a
hypothesis until the same trace-off Linux repetitions pass; revert it if evidence
does not support the correction. No control dimensions or visibility assertion is
relaxed.

The passive control reproduced all five failures. Its event sequence places the
document jump from scrollY 231 to 0 at upload-button focus, while preview images
are changing/loading. Editor/inspector heights remain correctly bounded, excluding
the grid-track hypothesis. Investigate the preview's intrinsic-height changes:
`locator-reference-preview` currently has only a maximum height, so different or
pending image dimensions move the upload controls. Add a deterministic delayed
image/aspect-ratio regression that compares control position within the editor.
Remove the unproven scroll-anchoring experiment. If the regression fails on the
original CSS, reserve the existing bounded preview height using `object-fit:
contain`; then repeat the original trace-off Linux viewport checks without passive
event instrumentation on their successful path.

The delayed/aspect-ratio regression fails on original CSS by 24.5 px, proving a
real flow-layout change independently of the intermittent viewport assertion.
Reserve the existing 12rem preview box (`height` instead of `max-height`) and keep
`object-fit: contain` so images retain their proportions. Remove passive scroll
instrumentation and the unrelated anchoring experiment; preserve failure-only
geometry evidence. Validate both the new regression and unchanged desktop/mobile
footer checks, then compare 20 trace-off Linux repetitions against the control.

The fixed preview passes all three focused local scenarios (delayed image,
desktop English and mobile German), the web build/typecheck and four design
checks. Run the two desktop scenarios 20 times each in Linux before accepting
the correction; the original desktop check previously failed 14/20 without it.

All 39 local Locator resource scenarios pass with the fixed preview. The focused
Linux run [47423562542](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47423562542)
has passed its 40 trace-off browser repetitions and is completing container
validation. Restore the original develop-only workflow guard and full
`npm run test:poc` command before integration; the final workflow must have no
diff against the original develop version. The next develop publication must pass
the complete platform suite and actual Railway revision verification.

Focused Linux validation completed successfully, including all container builds
and the synthetic Railway image check. The workflow is restored with no net diff
against develop. Secret hygiene passes for all indexed files; remote develop is
still `7bf6e38`. Continue the authorized merge/push and full delivery verification.
