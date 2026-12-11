# IOP-286 — Restore CI checks for localized analytical dates

Status: Completed; owner-approved publication and deployment retry. The owner reported failed GitHub Actions deployment on
2026-12-11 and requested a correction.

[Run 48776956981](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48776956981)
at `92bac82` failed five browser scenarios: two analysis drill-down journeys and
three equipment quick-access journeys still expect ISO month summaries after
[IOP-285](IOP-285-date-timeline.md) introduced localized display names. The other
201 browser scenarios passed; Railway was skipped because validation failed.

## Scope and acceptance

- [x] Reproduce the reported failures, then update only stale display assertions
  for English/German month summaries; retain exact ISO request payload checks,
  navigation, filters, caching, equipment identity and viewport assertions.
- [x] Run corrected journeys and the complete browser suite against the production
  build. Reuse exact-revision successful CI evidence for unchanged layers and
  record additional local validation and limitations.
- [x] Document evidence and commit the bounded correction on a story branch.
  Publication needs explicit authorization under the shared workflow; do not
  bypass failing checks or claim a hosted deployment succeeded without evidence.

No runtime, API, workflow, architectural boundary or visual identity change.
[Execution plan](../completed/IOP-286-date-summary-ci-plan.md).

The owner approved merging the correction into develop, publishing both branches
to origin and dispatching the workflow with deploy=true on 2026-12-11. See the
[publication record](../completed/IOP-286-publication-plan.md).
