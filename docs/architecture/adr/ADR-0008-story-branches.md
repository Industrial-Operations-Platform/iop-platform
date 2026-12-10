# ADR-0008: Story branches and owner-reviewed promotion

## Status

Accepted

Explicit owner instruction: principal branch master, integration develop, an
intermediate branch (named stage), temporary branches per story and no automatic push.

## Context

Documentation and implementation need isolated review before entering the principal
branch. Earlier work was committed on main; the owner now requests a branch-based
workflow while retaining control of merges and remote publication.

## Decision

Rename local main to master, preserving existing history. Create develop and stage
at the same baseline. Start new story work from develop on at least one temporary
branch per story: docs/IOP-NNN-slug, feature/IOP-NNN-slug or fix/IOP-NNN-slug.
For owner-requested feature batches, use the accepted stacked-branch refinement
below instead. Record the branch and its base in its execution plan. Apply this to
documentation as well as code.

The owner reviews and performs promotion through story → develop → stage → master.
Do not commit directly to long-lived branches or automatically merge/rebase/delete
review branches. Continue committing validated, authorized increments locally.
Ask at session end before pushing identified branches to the remote; no response
means no push. Do not change remote default-branch settings by inference.

## Consequences

Each story has a reviewable diff. Unmerged prerequisite work may require owner
integration before another story can depend on it. Separate local refs do not
configure CI, environments or remote protection. Existing commits remain on the
baseline rather than being destructively redistributed. The workflow applies to
new work from this point forward, not retroactively.

## Alternatives considered

- Continue direct principal-branch commits: conflicts with the requested review step.
- One shared temporary branch: mixes stories and complicates isolated review.
- Automatic merges or pushes: removes the owner's requested control.
- Rewrite existing history into story branches: unnecessary and not requested.

## Owner-approved publication convention — 2026-09-25

An affirmative answer to a publication request authorizes the agent to merge the
reviewed story into develop and push both refs to origin, unless the owner narrows
the request. State that complete destination when asking. This supersedes the
owner-performed merge requirement for that approved step only; stage/master,
force pushes, history rewrites and branch deletion need separate authorization.
See the [workflow](../../planning/workflow.md).

## Owner-approved publication completion — 2026-12-08

Under the owner's explicit standing instruction in
[IOP-272](../../planning/items/IOP-272-publication-completion.md), each affirmative
publication approval includes required documentation closure and finishing with
the primary checkout clean on develop, with local develop and origin/develop
synchronized. Preserve unrelated work and verify published Git refs directly.
Do not wait for or poll GitHub Actions or automatic deployment; do not infer their
success from a successful push. A later narrower instruction takes precedence.
Existing separate-approval requirements for stage/master promotion, history
rewrites and review branch deletion remain unchanged.

## Owner-approved feature batch stacks — 2026-12-10

Accepted by the owner's explicit request to save this standing directive; see
[IOP-280](../../planning/items/IOP-280-stacked-feature-batches.md).

When several features are requested together, implement all authorized stories
using one branch per story in a sequential stack. The first starts from develop;
each subsequent branch starts from the preceding validated story head. Record the
base branch/commit in each story's plan and retain separate items and logical
commits. Review a story's incremental diff against its recorded base; inherited
earlier features are dependencies, not additional work assigned to that story.
This explicitly authorizes dependent branching within the requested batch and
supersedes the develop-only base rule for those subsequent branches.

Validate the individual features and combined final state. Keep earlier branch
heads for review and do not publish intermediate features. At batch completion,
request one publication approval naming all stack branches and develop. The existing
approval convention then covers documentation closure, integration of the final
cumulative head into develop, and one atomic push of all named stack branches and
develop to origin. Only that final batch head updates develop; per-feature branch
history remains available without separate intermediate pushes or squashing it.

An incompatible remote advance or lack of atomic push support must be resolved
before publication. Do not infer permission to rewrite history or publish partial
intermediate states. Unrelated pending prerequisites remain separately authorized;
stage/master promotion and branch deletion retain their existing restrictions.
Finish clean on synchronized develop and verify remote heads directly; this does
not establish CI or deployment success.
