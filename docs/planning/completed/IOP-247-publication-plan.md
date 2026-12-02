# IOP-247 — Approved publication and Railway verification

Status: Completed. Branch: `feature/IOP-247-equipment-family-selection`.
[Scope](../items/IOP-247-equipment-family-selection.md) and implementation evidence
are retained in the linked completed plans.

On 2026-12-02 the owner approved integrating this story into `develop`, pushing
both branches to `origin` and making the changes active on Railway. This authorizes
the publication sequence and its documentation closure under Accepted ADR-0008.
Continue the same story branch, originally created from `develop`; no stage/master
promotion, force push, history rewrite or branch deletion is authorized.

## Steps and validation

1. Verify the clean tree, fetch origin and compare current story/develop refs.
   Inspect the configured Railway development target and current served revision.
2. Follow the [deployment guide](../../development/railway.md): export a fresh
   protected remote PostgreSQL archive and verify its signature, required entries,
   table counts and imported months. No data restoration or business writes.
3. Commit this authorization on the story. Update develop from origin if needed,
   merge the story without rewriting history and verify ancestry/tree equality.
   Atomically push the story and develop, then independently verify remote hashes.
4. Observe complete GitHub validation, including the previously unavailable real
   PostgreSQL lookup regression and Docker builds, followed by automatic Railway
   deployment. Resolve necessary scoped failures without bypassing checks.
5. Verify exact served HTTPS revision, authentication boundaries and family/source
   interpretation assets. Run affected browser journeys against the hosted frontend
   using intercepted synthetic business APIs. Compare live table/import counts
   independently against the pre-release archive.
6. Record actual evidence, update item/backlog and archive this plan. Commit and
   integrate/push documentation closure under the same approval; verify parity,
   unchanged application inputs and clean working tree.

Tracked changes are limited to this plan, item/backlog and any scoped validation
fix required to deliver IOP-247. Private helpers, protected archives, CI logs and
hosted test artifacts stay ignored under `.railway/`. No credentials enter Git.
Initial state: clean story `f464778`, with three implementation commits over local
develop/tracked origin/develop `2e5eb81`. Local checks passed, including 12 affected
browser scenarios; Docker-dependent PostgreSQL execution still requires CI.

Fresh origin fetch confirmed develop parity at `2e5eb81`. Read-only inspection
confirmed project `IOP-development`, environment `development`, separate `iop` and
`database` services and automatic deployments enabled. HTTPS currently serves
`bff16e2`; the later develop commit is documentation-only. Existing successful CI
does not validate the new story; its complete run must succeed before deployment.

A fresh protected custom PostgreSQL archive (35,253,331 bytes) passed signature,
SHA-256 and required-table archive-list verification. All 63 table counts and 186
imports across May–December 2026 remained stable during export. The archive includes
the current December import; it is not the old initial snapshot. Private backup
files/manifests remain ignored under `.railway/`; no restore was performed.
Read-only inspection of the live application's scope also confirmed that the
explicit Hitliste designation binding matches this Railway installation.

## Publication evidence

Authorization commit `c721a83` merged without conflicts into develop as `050b2bb`.
Tree equality with the story, implementation ancestry and unchanged application
inputs relative to validated `f464778` passed. An atomic push published both refs;
independent `git ls-remote` confirmed story `c721a83` and develop `050b2bb`.

[Run 46911587660](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/46911587660)
passed complete Linux validation and automatic development deployment. The hosted
synthetic browser configuration and private evidence remain under `.railway/`.

The platform job passed 576 API, 417 web, 342 real PostgreSQL and 142 Playwright
cases, plus 114 tooling and 78 database configuration cases. It built all four
containers and passed the synthetic Railway image checks (migrations, combined
web/API, secure login, required password change and non-root runtime). This clears
the earlier local Docker-dependent PostgreSQL lookup gate. No validation was bypassed.

## Live verification

On 2026-12-02 independent HTTPS checks confirmed exact revision
`050b2bb6d22abe1adce884b27366594f156ded3e` at
[Railway development](https://iop-development-9fb7.up.railway.app). Web/API respond,
anonymous business reads and the equipment-search POST require authentication,
and served `Workspace-Cpt_0iG_.js` includes family analysis, same-place selection
and component-class interpretation. The deployed source binding matches this site.

The four affected browser suites passed all 12 scenarios against the hosted frontend
in 54.5 seconds, exit 0, using intercepted synthetic business APIs. They cover
1440px English/light, 375px German/dark and 320px English/light, exact place selection
across both notations, B/M/KM/SC summaries, day/month totals, individual metadata,
manual/prefix quick access and single-equipment behavior. Inspected hosted mobile
class-summary and desktop component-detail screenshots. No live login or business
mutation was needed.

A separate read-only comparison confirmed all 63 table counts and all 186 imports
across May–December remain unchanged from the protected pre-release archive.
No restore, volume replacement or source-data import was performed.

## Closure

Item/backlog mirror verified publication and this plan is archived. Commit the
documentation-only closure on the same story and integrate/push both refs under the
existing approval. Application inputs remain identical to the live `050b2bb`
release; no additional runtime deployment is required. Check links/statuses,
whitespace, ancestry/tree equality, origin parity and a clean final tree. Preserve
all review branches. Final ref hashes are reported in the completion message.
