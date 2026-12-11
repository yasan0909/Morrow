# Pull request checklist: prepare changes people can review

Use this checklist as a thinking aid, not paperwork. Skip items that do not apply and explain unusual risks. The purpose is to make the change understandable, testable and safe to integrate.

## Before opening

- [ ] The change addresses one clear problem.
- [ ] The branch is based on the intended target branch.
- [ ] The diff contains only relevant files.
- [ ] No credentials, generated files or private data were added.
- [ ] Tests and formatting checks were run where relevant.
- [ ] Documentation and examples reflect the new behavior.
- [ ] Configuration and dependency changes are intentional.
- [ ] The change does not silently alter a public contract.
- [ ] The commit history is understandable enough for the project policy.

## In the description

- [ ] Explain the user or maintainer problem.
- [ ] Summarize the approach and important trade-offs.
- [ ] List exact checks run and their result.
- [ ] Mention checks that could not be run.
- [ ] Link related issues.
- [ ] Call out migrations, compatibility changes and deployment risks.
- [ ] Include screenshots or recordings only when they clarify a UI change.
- [ ] State known limitations and follow-up work.

## During review

- [ ] Respond to each blocking concern.
- [ ] Keep review discussion tied to behavior and maintainability.
- [ ] Re-run checks after meaningful changes.
- [ ] Confirm the final diff still matches the PR description.
- [ ] Check that new commits do not introduce unrelated changes.
- [ ] Resolve conversations only after the underlying concern is addressed.

## Before merging

- [ ] Required checks have passed for the latest commit.
- [ ] Required approvals are present.
- [ ] Conversations are resolved according to project policy.
- [ ] The chosen merge method matches repository conventions.
- [ ] Follow-up work is tracked rather than hidden in comments.
- [ ] Release notes or migration docs are updated when needed.
- [ ] The target branch is still the correct destination.

## A useful PR description template

~~~markdown
## Why
What problem does this solve?

## What changed
- Main change
- Supporting change

## How was it tested?
- Command or workflow:
- Result:
- Not tested:

## Risks and follow-up
Mention migrations, compatibility, deployment or remaining work.
~~~

Do not claim a test passed if it was not run. Honest limitations help reviewers make a better decision.

---
[Back to GitHub index](README.md) · [Morrow home](../../README.md)
