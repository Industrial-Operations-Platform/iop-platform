# IOP-277 — Restore CI demo migration admission

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-09): diagnose and fix the failing GitHub Actions validation
after publishing BJ. Actions run [48261720443](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48261720443)
failed in database setup with `Unsupported migration version for demo maintenance`.
The same failure preceded BJ in run 48258330806. The later documentation-only run
skipped platform validation and is not evidence of recovery.

## Acceptance

- Admit the reviewed IOP-275 single-equipment-search migration in offline demo
  maintenance while retaining exact history checks and rejection of unknown schemas.
- Add regression evidence that the reviewed maintenance inventory matches committed
  migrations; retain real PostgreSQL register/reset and isolation checks.
- Run relevant tests and the full CI validation path where available; record actual
  results and any remaining environment limitations. Do not bypass failing checks.

Related: [IOP-275](IOP-275-equipment-search-ux.md) and
[IOP-276](IOP-276-belt-junction.md). Reuse existing database tooling under Accepted
ADR-0032/0034; no migration, production reset or architectural pattern change.

[Execution and validation](../completed/IOP-277-ci-demo-migrations-plan.md).
[Approved publication](../completed/IOP-277-publication-plan.md).
