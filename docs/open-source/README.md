# Contributing to open source: make changes maintainers can review

<p align="center"><img src="../../assets/open-source-contribution.svg" alt="Open source contribution workflow" width="100%"></p>

Open source contribution is not limited to writing code. Good bug reports, documentation fixes, reproductions, translations, accessibility improvements, testing and thoughtful reviews can all make a project better.

A useful contribution starts with understanding the project and respecting the maintainers' process. A large pull request is not automatically more valuable than a small, well-explained fix.

## 1. Find a project that fits

Look for software you already use or a problem you understand. Before choosing a task, check:

- Is the project maintained?
- Is there a license?
- Are setup and contribution instructions clear?
- Are issues and pull requests receiving thoughtful responses?
- Does the project have a code of conduct and security policy?
- Are supported versions and known limitations documented?
- Does the task fit the project's direction?

A high star count does not guarantee that a project is active, safe or welcoming. Recent maintenance, release activity and maintainer communication are more useful signals.

## 2. Read the project before changing it

Start with the README, contribution guide, code of conduct and security policy. Look at recent releases and pull requests to understand the project's conventions. Search existing issues before reporting a bug or starting a feature.

If expected behavior is unclear, ask one focused question. Avoid opening a large pull request before maintainers agree that the change fits the project.

Read the license before reusing code or assets. Publicly visible does not mean unrestricted. Follow the license terms and preserve required notices.

## 3. Choose a contribution that can be completed

Good first contributions often include:
- correcting an inaccurate setup step;
- adding a missing test for a reproducible bug;
- improving a confusing explanation;
- documenting an existing feature;
- adding a small example;
- reproducing an issue on another supported platform;
- improving keyboard navigation or accessibility.

Avoid claiming an issue unless the project has an assignment process and you intend to work on it. If you cannot continue, tell the maintainers so someone else can take over.

## 4. Set up a fork-based workflow

Some projects accept branches from collaborators; others use forks. Follow the repository's instructions. A common fork workflow looks like this:

~~~bash
git clone https://github.com/YOUR-USER/PROJECT.git
cd PROJECT
git remote add upstream https://github.com/ORIGINAL-OWNER/PROJECT.git
git remote -v
git switch -c fix/clear-problem-name
~~~

Replace the example names with the actual repository and account. Do not push to a repository you do not own unless you have permission.

Before making a change, sync your local base branch when appropriate:

~~~bash
git fetch upstream
git switch main
git merge upstream/main
git push origin main
~~~

Some projects prefer rebase instead of merge for this step. Follow their documented workflow.

## 5. Reproduce before you edit

For a bug:
1. Record the current behavior.
2. Find the smallest reliable reproduction.
3. Confirm whether the behavior is a bug or documented limitation.
4. Add or identify a test that demonstrates the problem.
5. Make the smallest change that fixes the cause.
6. Run the relevant tests and checks again.

This prevents a patch from solving a symptom while leaving the cause untouched.

A good reproduction includes the relevant version, environment, input and expected versus actual result. Remove credentials and private data before sharing it.

## 6. Make a contribution easy to review

- Keep one logical change per pull request.
- Explain the problem, not only the code you changed.
- Add or update tests when behavior changes.
- Update docs when commands, options or behavior change.
- Mention limitations and follow-up work.
- Respond to review comments respectfully.
- Keep generated files and unrelated formatting changes out of the diff unless required.

A useful PR description states the motivation, summary, testing performed and anything that remains untested.

## 7. Understand review feedback

Review feedback is about the proposed change, not your value as a contributor. Ask for clarification when a comment is unclear. If you disagree, explain the technical trade-off with evidence and remain focused on the project.

Maintainers may request changes, defer the PR or decline it because of project scope. That is part of open-source maintenance. Do not repeatedly ping people or demand a review deadline unless the project has explicitly committed to one.

## 8. Non-code contributions

Useful contributions include:
- reproducing a bug with a minimal example;
- improving unclear installation or upgrade instructions;
- adding missing examples;
- testing a release on a different platform;
- translating documentation while preserving technical meaning;
- helping triage issues using project guidelines;
- improving accessibility and user-facing error messages;
- reviewing documentation links and version-specific instructions.

For translations, keep technical terms consistent and do not silently change the meaning of commands or API behavior. If a source page changes, check whether the translation still matches it.

## 9. Respect maintainers and community rules

- Read the code of conduct.
- Use the project's preferred communication channel.
- Be patient with volunteer maintainers.
- Avoid posting the same request in multiple places.
- Keep discussions focused on behavior and evidence.
- Do not disclose private vulnerability details in a public issue.
- Respect decisions and licensing requirements.

A contribution should reduce maintenance burden, not create a new obligation that no one has agreed to own.

## 10. Before you submit

- [ ] I read the contribution instructions.
- [ ] The issue or task is understood.
- [ ] My change is focused.
- [ ] I ran relevant checks and described what I did.
- [ ] I updated documentation where needed.
- [ ] I removed secrets and private information.
- [ ] The PR explains why the change is useful.
- [ ] I followed the license and attribution requirements.
- [ ] I am prepared to respond to review feedback.

## 11. Practice exercise

Choose a project that explicitly welcomes contributions:

1. Read its README, license and contribution guide.
2. Find a small documentation issue or reproducible bug.
3. Search existing issues and pull requests.
4. Ask a focused question if the expected behavior is unclear.
5. Make one small change in a fork or branch.
6. Run the checks the project requests.
7. Write a PR description with exact testing details.
8. Respond to feedback and update the change.

If the project does not accept contributions or the task is outside its scope, choose another project rather than trying to force a change through.

## Video and guided practice

<p align="center"><a href="https://www.youtube.com/watch?v=WldXhauP024"><img src="https://img.youtube.com/vi/WldXhauP024/hqdefault.jpg" width="72%" alt="Watch GitHub's beginner guide to open-source contributions"></a></p>

- [Getting started with open source contributions for beginners](https://www.youtube.com/watch?v=WldXhauP024) — official GitHub walkthrough from finding a project to making a first contribution.
- [Open Source Friday: Your first contribution to OSS](https://www.youtube.com/watch?v=OsYqwxMC1tA) — an end-to-end example of a first contribution and pull request.
- [GitHub Skills](https://skills.github.com/) — interactive exercises for pull requests and contributing.
- [GitHub Docs: Contributing to projects](https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-open-source) — official contribution guidance.
- [GitHub for Beginners video series](https://www.youtube.com/@GitHub) — official GitHub learning videos.

## Official references

- [GitHub: Contributing to projects](https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-open-source)
- [GitHub Skills](https://skills.github.com/)
- [Choose an open source license](https://choosealicense.com/)
- [Open Source Guides](https://opensource.guide/)

---
[Back to Morrow home](../../README.md)
