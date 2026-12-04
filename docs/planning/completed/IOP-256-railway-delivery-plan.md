# IOP-256 - Develop CI and Railway delivery recovery

Status: Completed on 2026-12-04; full develop validation and the exact deployed
revision are verified. Scope: [permanent item](../items/IOP-256-saved-equipment-searches.md).
Original feature evidence: [implementation record](../completed/IOP-256-saved-equipment-searches-plan.md).
Branch: `fix/IOP-256-railway-delivery`, created from develop `7bf6e38`.

## Authorization and scope

The owner approved publication to origin/develop, reported failed GitHub checks
and the missing Railway update, and asked to finish recovery. This authorizes the
necessary correction, merge/push and development deployment. The owner separately
approved the protected private database copy after automatic review correctly
identified that copying operational rows locally needed explicit permission.
No further permission is pending for this delivery.

Affected files: Locator reference-preview CSS and resource browser tests,
this plan, the IOP-256 item/backlog. The workflow temporarily allowed focused,
manual Linux diagnostics only on this exact branch, with deployment disabled.
Both diagnostic workflow changes were removed before integration; the final
workflow is identical to the original develop version. No new architecture,
blanket retries, relaxed viewport assertions, history rewrite, stage/master
promotion, database reset or re-import is included.

## Diagnosis and correction

The [failed develop run](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47404351504)
passed 607 API, 511 web, 344 PostgreSQL and 173/174 browser scenarios. One bounded
unchanged rerun reproduced the desktop Locator footer visibility failure.
Railway was skipped, so publication alone had not delivered the feature.

The [trace-off Linux control](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47418623641)
failed 14/20 repetitions. Failure geometry and a subsequent passive event trace
localized an outer-page jump at upload-button focus while reference images loaded;
the editor and inspector heights were correctly bounded. The preview only had a
maximum height, allowing intrinsic image dimensions to move its controls.
A deterministic delayed-image/aspect-ratio regression fails on original CSS with
a 24.5 px control shift. Reserve the existing 12rem preview height and retain
`object-fit: contain`. Unproven anchoring changes and passive timing instrumentation
were removed; failure-only geometry/screenshot evidence remains.

## Validation and delivery steps

- Web build/typecheck and four design checks pass; secret hygiene passes.
- All 39 local Locator resource scenarios pass, including the new regression
  and unchanged desktop English/mobile German fixed-action assertions.
- [Focused Linux validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47423562542)
  passes 40 trace-off repetitions, all four container builds and the synthetic
  Railway-image check. Correction commit: `585d6e3`; CI restoration: `152746a`.
- Authorized develop merge: `c787a13`, pushed with the retained recovery branch.
  [Full develop validation and deployment](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47424631999)
  passed 607 API, 511 web, 344 PostgreSQL and 175 browser tests, all container
  builds and the synthetic Railway-image check. The Railway job also succeeded.
  Independent HTTPS verification confirms the exact served revision
  `c787a13634b1e292a9a21206c077193b69dccc8b`, responsive web/API, and rejection
  of anonymous business access. Health remains a process-liveness check.
- The approved private backup is protected and ignored. Its custom-archive header,
  SHA-256 and publication months/counts are verified, and read-only pre/post-export
  table counts match. A further pre-deployment comparison found no changes.
  Private paths/manifests remain outside Git. Docker is unavailable locally, so
  no isolated restore is claimed; the active database was never restored/reset.
- Post-deployment comparison preserves every existing business-table count and
  all imported months. The sole changes are the new empty saved-search table and
  one migration-history entry. No active data was reset, restored or re-imported.
- The item/backlog are complete and this record is archived. Final evidence is
  published as documentation only; IOP-225 intentionally skips another application
  deployment for that closing increment. The served application revision remains
  the fully validated runtime merge above.
