# IOP-267 — Owner-approved develop publication

Status: In progress. The owner explicitly authorized uploading the completed
correction, updating origin and leaving the primary checkout on develop on
2026-12-07. No further confirmation is required for this merge/publication.
Branch: `fix/IOP-267-surface-sensor-highlight`; implementation `88c5e58`.
[Item](../items/IOP-267-surface-sensor-highlight.md) ·
[Local validation](../completed/IOP-267-surface-sensor-highlight-plan.md).

## Steps and validation

1. Fetch origin and verify the clean story checkout. Develop and origin/develop
   both start at `c1e6f01`, the exact story base. Preserve other branches/worktrees.
2. Commit this authorization on the story, merge normally into develop and verify
   the integrated application matches validated implementation `88c5e58`. Reuse
   its recorded web/architecture tests, production build and browser evidence
   when integration changes no application files.
3. Push the story and develop atomically to origin; independently read back the
   server heads. Record results, synchronize item/backlog and archive this plan.
   Commit the documentation closure on the story, merge/push both refs under the
   same authorization and verify a clean primary develop checkout with zero
   remote divergence. Do not wait for further user confirmation or CI/delivery.

Expected files: this plan, IOP-267 item/backlog and implementation evidence.
Check relative links, statuses, whitespace and changed-file secret hygiene.
This publication includes no stage/master promotion, force push, history rewrite,
branch deletion, manual deployment or installed/private data changes. Remote
CI/delivery success is not claimed by Git-publication verification.

## Evidence

Origin fetch succeeded; the story checkout is clean. Local and remote develop
match `c1e6f01f4aae64d92e4f1b3db1f05269eeb854c7` with zero divergence.
Merge, push and final server-ref verification are pending.
