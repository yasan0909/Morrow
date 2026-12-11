# Pull request checklist

Use this checklist as a thinking aid, not paperwork. Skip items that do not apply and explain unusual risks.

## Before opening

- [ ] The change addresses one clear problem.
- [ ] The branch is based on the intended target branch.
- [ ] The diff contains only relevant files.
- [ ] No credentials, generated files or private data were added.
- [ ] Tests and formatting checks were run where relevant.
- [ ] Documentation and examples reflect the new behavior.

## In the description

- [ ] Explain the user or maintainer problem.
- [ ] Summarize the approach and important trade-offs.
- [ ] List exact checks run and their result.
- [ ] Mention checks that could not be run.
- [ ] Link related issues.
- [ ] Call out migrations, compatibility changes and deployment risks.

## During review

- [ ] Respond to each blocking concern.
- [ ] Keep review discussion tied to behavior and maintainability.
- [ ] Re-run checks after meaningful changes.
- [ ] Confirm the final diff still matches the PR description.

## Before merging

- [ ] Required checks have passed.
- [ ] Required approvals are present.
- [ ] Conversations are resolved according to project policy.
- [ ] The chosen merge method matches repository conventions.
- [ ] Follow-up work is tracked rather than hidden in comments.
