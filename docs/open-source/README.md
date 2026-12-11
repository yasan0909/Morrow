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

## Start small and verify the setup

1. Read the README, contribution guide and code of conduct.
2. Search issues and pull requests to avoid duplicate work.
3. Ask a focused question if the expected behavior is unclear.
4. Fork the repository if that is the project's workflow.
5. Clone your fork and add the original repository as an upstream remote.
6. Create a branch for one change.
7. Reproduce the problem before editing.
8. Make the smallest change that solves it.
9. Run relevant tests and checks.
10. Open a pull request with context and test results.

Example remote setup:

```bash
git clone https://github.com/YOUR-USER/PROJECT.git
cd PROJECT
git remote add upstream https://github.com/ORIGINAL-OWNER/PROJECT.git
git remote -v
git switch -c fix/clear-problem-name
```

Replace the example names with the actual repository and account. Do not push to a repository you do not own unless you have permission.

## Make a contribution easy to review

- Keep one logical change per pull request.
- Explain the problem, not only the code you changed.
- Add or update tests when behavior changes.
- Update docs when commands, options or behavior change.
- Mention limitations and follow-up work.
- Respond to review comments respectfully.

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

## Official references

- [GitHub: Contributing to projects](https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-open-source)
- [GitHub Skills](https://skills.github.com/)
- [Choose an open source license](https://choosealicense.com/)
