# Issues and Projects: turn loose work into clear tasks

Issues help a team discuss and track bugs, tasks, questions and proposals. GitHub Projects can organize issues and pull requests across one or more repositories. The goal is not to create more administration; it is to make the next useful action clear.

## 1. Decide whether an issue is the right place

Use an issue when work needs a trackable outcome, discussion or owner. Use a discussion area when the conversation is open-ended and does not yet have a defined task. Use private security reporting for vulnerabilities that should not be disclosed publicly.

Before opening a new issue:
- search existing open and closed issues;
- check the project's documentation and known limitations;
- confirm that the behavior is not already expected;
- collect a minimal reproduction if the issue is a bug.

Avoid opening duplicate reports simply because an older issue is closed. If the problem has returned, explain what changed and provide current evidence.

## 2. Write an issue that can be acted on

A useful title states the outcome or symptom. Avoid titles such as “Help”, “Something is broken” or “Please fix”.

Bug report template:

~~~markdown
## Summary
What is wrong? Keep this concise.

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
~~~

A strong report makes the smallest reliable reproduction possible. Include exact versions and commands when they matter. If the bug is intermittent, state how often it occurs and what conditions make it more likely.

Do not post credentials, private customer information or unredacted logs. If a report contains sensitive data, remove it and follow the project's private reporting process.

## 3. Write feature requests around the problem

A feature request should explain:
- who has the problem;
- what they are trying to accomplish;
- how they currently work around it;
- what outcome would make the experience better;
- relevant constraints or accessibility needs.

Avoid prescribing a large implementation before the problem is understood. Maintainers may know a smaller solution or decide that the feature does not fit the project.

A useful feature request can include acceptance criteria:

~~~markdown
## Problem
Describe the user need.

## Desired outcome
What should become possible?

## Acceptance criteria
- [ ] The expected behavior is observable.
- [ ] Existing behavior remains compatible where required.
- [ ] Documentation explains the new option.
~~~

## 4. Use labels consistently

A small label set is easier to maintain than dozens of overlapping labels. Examples:

- bug: confirmed defect;
- documentation: docs need work;
- good first issue: scoped task suitable for a new contributor;
- help wanted: maintainer welcomes assistance;
- needs reproduction: more information is required;
- needs decision: design or scope is not settled;
- duplicate: same underlying report already exists.

Agree on meanings. A label should communicate something useful, not decorate the issue. Avoid assigning priority labels without a shared definition of what each priority means.

## 5. Assign owners and milestones thoughtfully

Assign an issue when a person has agreed to work on it or is responsible for a decision. Do not assign someone simply because they commented once.

Milestones can group work toward a release or deadline. Use them when the date or release boundary is real and maintained. A milestone that no one updates becomes misleading.

For a small project, a short list of open issues may be enough. Do not create a complicated project board before the team has enough work to justify it.

## 6. Link work together

Issues can be referenced from pull requests and commits. In a pull request description, keywords such as Fixes #123 can close a linked issue when the PR is merged into the repository's default branch.

Confirm the repository and issue number before using closing keywords. A reference such as #123 may point to a different issue if the work spans repositories; use a fully qualified reference when needed.

Linking helps maintain context:
- an issue explains the problem;
- a PR explains the proposed change;
- commits show the implementation history;
- a release note explains when users received the change.

## 7. Projects: organize a workflow

A project can use a table, board or roadmap view. Start with a few meaningful fields, for example:

- Status: Todo, In progress, Done;
- Priority: Low, Medium, High;
- Iteration or target date, only if the team will maintain it;
- Area: the component or team responsible.

A simple workflow might be:

~~~text
Todo -> In progress -> In review -> Done
~~~

Define what each state means. For example, “Done” might mean merged, released or verified in production; those are not always the same event.

Do not turn a small repository into a complicated project-management system. The board should reflect real work and have an owner who keeps it current.

## 8. Triage routine

A practical weekly review:

1. Check new reports for duplicates and missing details.
2. Ask for clarification politely where needed.
3. Confirm whether the issue is reproducible.
4. Set a label and owner only when appropriate.
5. Decide whether the issue is in scope.
6. Close resolved issues with a short explanation.
7. Revisit old issues rather than leaving them silently abandoned.

When closing an issue, explain the reason: fixed, duplicate, not reproducible, out of scope or superseded. If the decision may disappoint the reporter, be clear and respectful.

## 9. Safety and privacy

Public issues are public records. Do not post passwords, access tokens, private keys, private customer data or unredacted logs. Use the repository's private security reporting route for vulnerability reports.

If you accidentally publish a secret, revoke or rotate it immediately. Deleting the comment or editing the issue does not guarantee that the value was never copied or cached.

## 10. Practice exercise

Choose a small project you own:

1. Write a bug report for a harmless issue you can reproduce.
2. Include expected and actual behavior.
3. Add exact reproduction steps.
4. Create labels with clear definitions.
5. Create a small project board with only three or four states.
6. Link a pull request to the issue using the project's chosen workflow.
7. Close the issue with a clear explanation after the change is merged.

The exercise is complete when another person can understand the task without asking you to explain it privately.

## Video and guided practice

- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — demonstrates a practical automation workflow connected to issues.
- [GitHub Skills](https://skills.github.com/) — interactive practice for issues, pull requests and project workflows.
- [GitHub Docs: Issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues) — official guide to issue tracking.

## Sources

- [GitHub Docs: About issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues)
- [GitHub Docs: About Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
- [GitHub Docs: Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue)

---
[Back to GitHub index](README.md) · [Morrow home](../../README.md)
