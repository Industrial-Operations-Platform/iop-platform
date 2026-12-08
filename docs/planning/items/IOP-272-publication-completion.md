# IOP-272 — Complete approved publication on clean synchronized develop

Status: Completed; story and develop published to origin on 2026-12-08.
Explicit owner instruction: each affirmative
publication approval includes leaving the primary checkout clean on develop,
updating local develop and origin/develop and not waiting for GitHub Actions.
The owner requests this convention for subsequent approvals as well as IOP-271.

## Scope and acceptance

- [x] Persist this default in AGENTS.md, the shared workflow and Accepted ADR-0008.
- [x] Retain explicit approval before publication and existing protections for
  unrelated work, stage/master, history rewrites and review branch deletion.
- [x] Verify documentation, publish the convention under this owner instruction,
  and finish clean on develop with matching local and remote heads. Verify Git
  publication directly; do not poll or claim CI/automatic delivery success.

No application, deployment configuration or private-data changes.
[Execution and publication evidence](../completed/IOP-272-publication-completion-plan.md).
