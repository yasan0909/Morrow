# Set up a repository people can use

A repository's first impression is practical: can a visitor understand it, run it, trust its status and find a way to ask for help?

## Before publishing

- Choose a name that is readable and specific.
- Write a one-sentence description that says what the project does.
- Add a README with purpose, status, prerequisites and setup steps.
- Choose a license that matches how you want others to use the work.
- Add a `.gitignore` for generated files and local secrets.
- Add contribution and security guidance if outside contributions are welcome.
- Check that no credentials, private data or generated build artifacts are committed.

## README structure

A useful order for many software projects:

1. Project name and one-line purpose.
2. Status: stable, experimental, archived or actively developed.
3. What it does and what it does not do.
4. Requirements and supported environments.
5. Installation and a minimal first run.
6. Configuration with safe example values.
7. Common tasks and examples.
8. Tests and development setup.
9. Known limitations.
10. License, contribution and security links.

Do not add badges that imply tests, releases or coverage exist when they do not.

## Topics and description

Use a short description that explains the project's actual purpose. Add repository topics that match the technologies, audience and problem domain. Avoid unrelated popular tags; they make discovery worse and set false expectations.

## Releases

A release should identify what changed, any upgrade steps, known breaking changes and relevant assets. Tagging a commit is not the same as writing useful release notes.

## Review before sharing

- [ ] README setup steps work from a clean checkout.
- [ ] Links point to the correct files.
- [ ] License is present and intentional.
- [ ] No secrets or personal data are tracked.
- [ ] Default branch is clear.
- [ ] Issues and pull requests have useful templates if needed.
- [ ] Repository description and topics accurately describe the project.

Official references: [About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories), [README files](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes), [Licensing a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).
