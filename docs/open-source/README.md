# Contributing to open source

Open source contribution is not limited to writing code. Good bug reports, documentation fixes, reproductions, translations and thoughtful reviews can all make a project better.

## Find a project that fits

Look for software you already use or a problem you understand. Before choosing a task, check:

- Is the project maintained?
- Is there a license?
- Are setup and contribution instructions clear?
- Are issues and pull requests receiving thoughtful responses?
- Does the project have a code of conduct and security policy?

A high star count does not guarantee that a project is active, safe or welcoming.

## Read the project before changing it

Start with the README, contribution guide, code of conduct and security policy. Look at recent releases and pull requests to understand the project's conventions. Search existing issues before reporting a bug or starting a feature.

If the expected behavior is unclear, ask one focused question. Avoid opening a large pull request before maintainers agree that the change fits the project.

## Set up a fork-based workflow

Some projects accept branches from collaborators; others use forks. Follow the repository's instructions. A common fork workflow looks like this:

```bash
git clone https://github.com/YOUR-USER/PROJECT.git
cd PROJECT
git remote add upstream https://github.com/ORIGINAL-OWNER/PROJECT.git
git remote -v
git switch -c fix/clear-problem-name
```

Replace the example names with the actual repository and account. Do not push to a repository you do not own unless you have permission.

Before making a change, sync your local base branch when appropriate:

```bash
git fetch upstream
git switch main
git merge upstream/main
git push origin main
```

Some projects prefer rebase instead of merge for this step. Follow their documented workflow.

## Reproduce before you edit

For a bug:
1. Record the current behavior.
2. Find the smallest reliable reproduction.
3. Confirm whether the behavior is a bug or documented limitation.
4. Add or identify a test that demonstrates the problem.
5. Make the smallest change that fixes it.
6. Run the relevant tests and checks again.

This prevents a patch from solving a symptom while leaving the cause untouched.

## Make a contribution easy to review

- Keep one logical change per pull request.
- Explain the problem, not only the code you changed.
- Add or update tests when behavior changes.
- Update docs when commands, options or behavior change.
- Mention limitations and follow-up work.
- Respond to review comments respectfully.

A useful PR description states the motivation, summary, testing performed and anything that remains untested.

## Etiquette that saves time

Be patient: maintainers may be volunteers. Do not demand a review or repeatedly ping people. If you disagree, explain the technical trade-off and stay focused on the project. Follow the repository's stated process even if another project does things differently.

## Non-code contributions

Useful contributions include:
- Reproducing a bug with a minimal example.
- Improving unclear installation or upgrade instructions.
- Adding missing examples.
- Testing a release on a different platform.
- Translating documentation while preserving technical meaning.
- Helping triage issues using the project's guidelines.

## Before you submit

- [ ] I read the contribution instructions.
- [ ] The issue or task is understood.
- [ ] My change is focused.
- [ ] I ran relevant checks and described what I did.
- [ ] I updated documentation where needed.
- [ ] I removed secrets and private information.
- [ ] The PR explains why the change is useful.

## Official references

- [GitHub: Contributing to projects](https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-open-source)
- [GitHub Skills](https://skills.github.com/)
- [Choose an open source license](https://choosealicense.com/)
