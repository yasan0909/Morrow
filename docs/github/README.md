# GitHub in practice

Git is the version control system. GitHub is a platform built around Git repositories, collaboration and project workflows. You can use Git without GitHub, and GitHub repositories still rely on Git concepts such as commits and branches.

## A repository that people can understand

A useful repository usually answers these questions quickly:

- What does this project do?
- Who is it for?
- How can someone try it?
- Where can a person report a problem?
- How can someone contribute?
- What license and security expectations apply?

A strong README is not a sales pitch. Put the purpose, current status, setup steps and limitations near the top. Link deeper explanations rather than forcing every detail into one page.

For a practical setup walkthrough, see [Repository setup](repository-setup.md).

## Branch-based collaboration

A common workflow:

```mermaid
flowchart TD
  A[Choose an issue or task] --> B[Create a branch]
  B --> C[Make a focused change]
  C --> D[Commit and push]
  D --> E[Open a pull request]
  E --> F[Review and update]
  F --> G[Checks pass]
  G --> H[Merge using project policy]
```

1. Create an issue or agree on a task.
2. Create a branch from the default branch.
3. Make a focused change and commit it.
4. Push the branch to GitHub.
5. Open a pull request (PR).
6. Explain the problem, approach, testing and trade-offs.
7. Review feedback, update the branch and resolve conversations.
8. Merge using the repository's chosen policy.

A pull request is a place to discuss and review proposed changes before integrating them. It is not just a button for uploading code.

## Write a useful pull request

A good PR description includes:

- **Why:** the problem or user need.
- **What:** the meaningful changes.
- **How tested:** exact checks run, plus anything not tested.
- **Risk:** behavior that might change or require extra review.
- **Related work:** issue links or follow-up tasks.

Keep PRs small enough to review. If a change touches unrelated areas, consider splitting it. Use the [pull request checklist](pull-request-checklist.md) before requesting review.

## Reviews that help

Review the behavior and maintainability, not the author's personality. Ask questions when intent is unclear, explain why a concern matters, and distinguish blocking defects from optional suggestions.

The full [pull request review guide](reviewing-pull-requests.md) explains how to inspect behavior, security, tests and maintainability, and how to leave useful comments.

## Issues and project planning

A useful issue includes a specific title, expected and actual behavior, reproduction steps, environment details and sanitized evidence. Feature requests should explain the problem before prescribing an implementation.

Use [Issues and Projects](issues-and-projects.md) for issue templates, labels, linking work and keeping a project board manageable.

## GitHub features worth knowing

- **Issues:** track bugs, tasks and discussions tied to work.
- **Pull requests:** review and integrate proposed changes.
- **Discussions:** host open-ended community conversations when enabled.
- **Projects:** organize work across issues and pull requests.
- **Releases:** publish a named version with notes and assets.
- **Actions:** automate tests, builds and maintenance tasks.
- **CODEOWNERS:** suggest reviewers for paths in a repository.
- **Branch protection / rulesets:** set requirements around important branches, subject to plan and repository configuration.

Feature availability and exact settings can change. Use the linked official documentation for current details.

## Make the project approachable

Add clear setup instructions, a license, contribution guidance and a security reporting path. Keep labels meaningful. Close stale issues with an explanation rather than silently abandoning them. For recurring upkeep, use the [repository maintenance checklist](repository-maintenance.md).

## Official references

- [GitHub Docs](https://docs.github.com/)
- [About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)
- [About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [About issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues)
- [GitHub Skills](https://skills.github.com/)
- Next: [Automation and CI](../automation/README.md)
