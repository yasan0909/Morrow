# Issues and Projects: turn loose work into clear tasks

Issues help a team discuss and track work. GitHub Projects can organize issues and pull requests across one or more repositories.

## Write an issue that can be acted on

A useful issue starts with a clear outcome. Avoid titles such as “Help” or “Something is broken”.

For a bug, include:

```text
## Summary
What is wrong?

## Expected behavior
What should happen?

## Actual behavior
What happens instead?

## Steps to reproduce
1.
2.
3.

## Environment
Application version, operating system, browser or runtime.

## Evidence
Sanitized logs or a minimal example. Remove tokens, passwords and personal data.
```

For a feature request, explain the user problem before proposing a particular implementation. Maintainers may know a simpler solution.

## Use labels consistently

A small label set is easier to maintain than dozens of overlapping labels. Examples:
- `bug`: confirmed defect;
- `documentation`: docs need work;
- `good first issue`: scoped task suitable for a new contributor;
- `help wanted`: maintainer welcomes assistance;
- `needs reproduction`: more information is required.

Agree on meanings. A label should communicate something useful, not decorate the issue.

## Link work together

Issues can be referenced from pull requests and commits. In a pull request description, keywords such as `Fixes #123` can close a linked issue when the PR is merged into the repository's default branch. Confirm the repository and issue number before using closing keywords.

## Projects: organize a workflow

A project can use a table, board or roadmap view. Start with a few meaningful fields, for example:
- Status: Todo, In progress, Done;
- Priority: Low, Medium, High;
- Iteration or target date, only if the team will maintain it.

Do not turn a small repository into a complicated project-management system. The board should reflect real work and have an owner who keeps it current.

## Triage routine

A practical weekly review:
1. Check new reports for duplicates and missing details.
2. Ask for clarification politely where needed.
3. Confirm whether the issue is reproducible.
4. Set a label and owner only when appropriate.
5. Close resolved issues with a short explanation.
6. Revisit old issues rather than leaving them silently abandoned.

## Safety and privacy

Public issues are public records. Do not post passwords, access tokens, private keys, private customer data or unredacted logs. Use the repository's private security reporting route for vulnerability reports.

## References

- [GitHub Docs: Issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues)
- [GitHub Docs: Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
- [GitHub Docs: Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue)
