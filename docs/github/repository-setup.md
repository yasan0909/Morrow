# Set up a repository people can use and trust

A repository's first impression is practical: can a visitor understand it, run it, trust its status and find a way to ask for help? Good setup reduces repeated questions and makes contributions safer.

This guide covers the decisions that matter before and after the first push.

## 1. Choose a clear purpose and name

A useful repository name is:
- readable and reasonably short;
- specific enough to distinguish the project;
- stable enough that links will not need frequent changes;
- free of misleading claims about what the project does.

Write a one-sentence description that says what the project actually provides. Avoid keyword stuffing and popular tags unrelated to the repository.

Before creating a new repository, check whether the project belongs in an existing one. Splitting related components across repositories can help independent releases, but unnecessary fragmentation makes development and documentation harder.

## 2. Decide public, private or internal

Choose visibility based on the project's purpose and the data it contains.

- **Public:** anyone can view the repository. Treat every committed file and discussion as public.
- **Private:** access is limited to people and integrations granted permission.
- **Internal:** available within an organization, subject to the organization's plan and policy.

Visibility is not a substitute for secret management. Never commit credentials, private customer data or information that should not be shared. A repository can become public later, and history may contain files that are no longer visible in the latest version.

## 3. Build a useful README

A useful order for many software projects:

1. Project name and one-line purpose.
2. Status: stable, experimental, archived or actively developed.
3. What it does and what it does not do.
4. Supported platforms and requirements.
5. Installation and a minimal first run.
6. Configuration with safe example values.
7. Common tasks and examples.
8. Tests and development setup.
9. Known limitations and troubleshooting.
10. License, contribution and security links.

Put the first successful experience near the top. Do not make readers search through a long history of design decisions before they can install or try the project.

A README should remain honest. Separate available features from planned work and label experimental behavior clearly.

## 4. Add the right project files

| File | Why it matters |
|---|---|
| README.md | Explains purpose and first steps |
| LICENSE | States reuse and distribution terms |
| .gitignore | Excludes generated and local files |
| CONTRIBUTING.md | Explains how to propose changes |
| CODE_OF_CONDUCT.md | Sets community behavior expectations |
| SECURITY.md | Explains private vulnerability reporting |
| CHANGELOG.md or release notes | Helps users understand changes between versions |

Not every project needs every file, but each should have an owner and a purpose. Do not add a license file unless the project owner has chosen the terms.

## 5. Write a practical .gitignore

A .gitignore file prevents matching untracked files from being added accidentally. It does not remove files already tracked.

A generic example:

~~~gitignore
# Dependencies and generated output
node_modules/
dist/
build/
coverage/

# Local environment
.env
.env.*
!.env.example

# Editor and OS noise
.DS_Store
Thumbs.db
.vscode/
.idea/
~~~

Adapt this for the actual language, build system and editor. Avoid broad patterns that hide source files or important project configuration.

If a file is already tracked, inspect the repository state and remove it from tracking deliberately. If it contains a credential, rotate that credential first; ignoring or deleting the file does not erase it from history.

## 6. Configuration without leaking secrets

Document required settings with placeholders:

~~~text
API_BASE_URL=https://example.invalid
API_TOKEN=replace-with-a-local-secret
~~~

A committed .env.example should contain names and safe placeholder values only. Keep real local values in an ignored file or a supported secret manager.

Explain:
- which variables are required;
- which have safe defaults;
- which values are secrets;
- how to generate or obtain them through legitimate project setup;
- what happens when a value is missing;
- whether a setting differs between development and production.

Never include real access tokens, private keys or passwords in examples, screenshots or CI logs.

## 7. Use topics and repository metadata accurately

Use a short description that explains the project's actual purpose. Add topics that match the technologies, audience and problem domain.

Good topics help relevant people discover the project. Unrelated popular tags create noise and set false expectations. Review them when the project's scope changes.

## 8. Make contribution paths explicit

If outside contributions are welcome, explain:
- how to report a bug;
- how to propose a feature;
- which branch to target;
- how to run tests;
- whether formatting or linting is required;
- how pull requests are reviewed;
- what information must not be posted publicly.

Use issue and pull request templates only when they improve the quality of reports. Too many required fields can discourage useful contributions.

## 9. Protect the project

Before sharing:
- check tracked files for secrets;
- limit collaborator and app permissions;
- enable relevant automated checks;
- protect important branches when appropriate;
- document a private security reporting route;
- review workflows that can access credentials.

A public issue is not the right place for an unpatched vulnerability or sensitive evidence. See [Security](../security/README.md).

## 10. Releases and support policy

A release should identify what changed, upgrade steps, known breaking changes and relevant assets. Tagging a commit is not the same as writing useful release notes.

State whether the project is actively maintained, which versions receive fixes and how users can report a problem. If the project is archived, explain whether users should migrate and where the final supported version can be found.

## 11. Review before sharing

- [ ] README setup steps work from a clean checkout.
- [ ] Links point to the correct files.
- [ ] License is present and intentional.
- [ ] No secrets or personal data are tracked.
- [ ] Default branch is clear.
- [ ] Issues and pull requests have useful templates if needed.
- [ ] Contribution and security guidance are accurate.
- [ ] Automated checks run on the intended events.
- [ ] Repository description and topics accurately describe the project.
- [ ] The first-time contributor path has been tested by someone unfamiliar with the project.

## Video and guided practice

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — background on version control before publishing a repository.
- [GitHub Skills](https://skills.github.com/) — practice repository creation, Markdown and pull requests through interactive tasks.
- [GitHub Docs: Repository README files](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) — official README behavior and customization.

## Official references

- [About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)
- [README files](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
- [Licensing a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
- [GitHub repository security](https://docs.github.com/en/code-security)

---
[Back to GitHub index](README.md) · [Morrow home](../../README.md)
