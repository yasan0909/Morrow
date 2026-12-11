# GitHub in practice: build repositories people can trust

Git is the version-control system. GitHub is a platform built around Git repositories, collaboration, project workflows and automation. You can use Git without GitHub; GitHub repositories still rely on Git concepts such as commits, branches and remotes.

This guide connects the pieces: a useful repository, a clear contribution process, issues, pull requests, reviews, automation and maintenance.

<p align="center">
  <img src="../../assets/pull-request-lifecycle.svg" alt="Pull request lifecycle from task selection through review, checks and merge" width="100%">
</p>

## 1. A repository that people can understand

A visitor should be able to answer these questions quickly:

- What does this project do?
- Who is it for?
- What is the current status?
- How can someone try it?
- Where can a person report a problem?
- How can someone contribute?
- What license and security expectations apply?

A strong README is not a sales pitch. Put the purpose, current status, prerequisites, setup steps and limitations near the top. Link deeper explanations rather than forcing every detail into one page.

For a complete walkthrough, see [Repository setup](repository-setup.md).

## 2. Understand the main collaboration objects

| GitHub feature | What it is for | A common mistake |
|---|---|---|
| Repository | Stores project files, history and collaboration settings | Treating the README as the entire project |
| Issue | Tracks a bug, task, question or proposal | Opening a vague issue with no reproduction |
| Pull request | Proposes changes and provides a review conversation | Treating it as a file-upload button |
| Discussion | Hosts open-ended community conversations when enabled | Using it for a private vulnerability report |
| Project | Organizes work across issues and pull requests | Adding fields no one maintains |
| Actions | Runs automated workflows | Granting workflows more permissions than needed |
| Release | Communicates a version and its assets | Publishing a tag without useful upgrade notes |
| Rulesets | Applies repository or branch rules | Assuming every rule is available on every plan |

Features and exact settings can change. Use the linked official documentation for current details.

## 3. Branch-based collaboration: the full lifecycle

A common workflow:

1. Choose an issue or agree on a task.
2. Update your local default branch.
3. Create a focused branch.
4. Make a coherent change.
5. Run relevant checks.
6. Commit and push the branch.
7. Open a pull request.
8. Explain the problem, approach, testing and trade-offs.
9. Review feedback and update the branch.
10. Confirm checks and approvals.
11. Merge using project policy.
12. Delete the branch when it is no longer needed.

The local Git commands might look like this:

~~~bash
git switch main
git pull --ff-only
git switch -c docs/improve-setup
# Edit the relevant files and run checks.
git status
git diff
git add README.md docs/setup.md
git diff --cached
git commit -m "Clarify project setup"
git push -u origin docs/improve-setup
~~~

This assumes the repository uses main and that your local branch can fast-forward. Follow the actual project instructions if they differ.

## 4. Write a useful pull request

A good PR description includes:

- **Why:** the problem or user need.
- **What:** the meaningful changes.
- **How tested:** exact checks run, plus anything not tested.
- **Risk:** behavior that might change or require extra review.
- **Related work:** issue links or follow-up tasks.
- **Visual evidence:** screenshots or recordings only when they clarify a UI change.

Keep PRs small enough to review. If a change touches unrelated areas, consider splitting it. Use the [pull request checklist](pull-request-checklist.md) before requesting review.

A concise template:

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

Do not claim a test passed if it was not run. If a check could not be run, say so and explain why.

## 5. Reviews that help

Review behavior and maintainability, not the author's personality. Ask questions when intent is unclear, explain why a concern matters, and distinguish blocking defects from optional suggestions.

A useful review checks:
- Does the change solve the stated problem?
- Are edge cases and failure paths handled?
- Are permissions and sensitive data treated safely?
- Are tests meaningful and repeatable?
- Does the change introduce unnecessary complexity?
- Do documentation and examples still match behavior?

The [pull request review guide](reviewing-pull-requests.md) explains how to inspect behavior, security, tests and maintainability, and how to leave useful comments.

## 6. Issues: turn a symptom into an actionable report

A useful bug issue includes a specific title, expected and actual behavior, minimal reproduction steps, environment details and sanitized evidence.

A useful feature request explains the problem before prescribing an implementation. Maintainers may know a simpler or safer approach.

Use [Issues and Projects](issues-and-projects.md) for issue templates, labels, linking work and keeping a project board manageable.

## 7. Make a project approachable

Add clear setup instructions, a license, contribution guidance and a security reporting path. Keep labels meaningful. Close stale issues with an explanation rather than silently abandoning them.

A project should make its support status clear:
- Is it actively maintained?
- Which versions are supported?
- Where are security reports handled?
- What is the expected response process?
- Are outside contributions welcome?

See the [repository maintenance guide](repository-maintenance.md).

## 8. Automation and branch rules

GitHub Actions can run tests, validate documentation, build artifacts and automate routine tasks. Start with checks that contributors can run locally, then automate them.

For important branches, consider rules that require relevant checks and review. Use the smallest permission set a workflow needs. Do not expose secrets to untrusted pull-request code.

Continue with [Automation and CI](../automation/README.md).

## 9. Repository setup checklist

Before inviting contributors, confirm:

- [ ] The README explains purpose, audience, status and setup.
- [ ] The license is present and intentional.
- [ ] The .gitignore matches the project stack.
- [ ] No secrets or private data are committed.
- [ ] Issues and pull requests have useful templates if needed.
- [ ] Contribution instructions explain the expected workflow.
- [ ] A private security reporting path is documented.
- [ ] Automated checks run and have clear ownership.
- [ ] Repository description and topics accurately describe the project.
- [ ] Release and support expectations are visible.

## Video and guided practice

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official overview of Git fundamentals.
- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — official practical introduction to Actions and CI.
- [GitHub Skills](https://skills.github.com/) — free interactive courses built around real GitHub tasks.

## Official references

- [GitHub Docs](https://docs.github.com/)
- [About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)
- [About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [About issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues)
- [GitHub Skills](https://skills.github.com/)

---
[Back to Morrow home](../../README.md) · [Automation and CI](../automation/README.md)
