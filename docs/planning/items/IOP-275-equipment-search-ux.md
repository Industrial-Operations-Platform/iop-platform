# IOP-275 — Accessible equipment search actions and saving

Status: In progress; implementation validated locally, PostgreSQL integration
verification pending because no container runtime is available.

Owner request (2026-12-09): saving additional filters is unclear/unavailable and
long equipment lists push Open analysis out of reach.

## Scope and acceptance

- [x] Keep Open analysis and Clear equipment selection visible while dialog content scrolls, on desktop and mobile.
- [x] Keep Save this selection discoverable, explain the empty state and allow named selections of 1–100 equipment items.
- [x] Save successive selections and restore their exact location/codes without applying the report prematurely.
- [ ] Preserve personal/source isolation, duplicate-name errors and existing capacity limits; migrate the lower bound without changing existing saved data.

Extends [IOP-256](IOP-256-saved-equipment-searches.md). No new architectural pattern.
[Execution plan](../active/IOP-275-equipment-search-ux-plan.md).

Implementation includes a forward constraint migration and an extended database
scenario. Actual PostgreSQL execution remains unverified; API/React/HTTP tests,
build, contract checks and ten browser scenarios pass. The owner approved merging
the story into `develop` and pushing both branches to `origin` on 2026-12-09.
Runtime deployment and PostgreSQL verification are not established by publication.
