# Repository maintenance: keep a project healthy over time

A repository is easier to trust when its purpose, ownership, support status and release process are clear. Maintenance is not only fixing bugs; it is making the next change safer and easier.

## 1. Make maintenance an explicit responsibility

Every active project needs someone to notice when:
- setup instructions stop working;
- dependencies become outdated;
- CI no longer runs;
- issues need triage;
- releases need notes;
- permissions or collaborators change;
- a security report arrives;
- the project is no longer maintained.

For a solo project, this may be one short monthly review. For a team, assign clear ownership rather than assuming “someone” will do it.

## 2. A monthly maintenance pass

- Review open issues and pull requests.
- Check dependency alerts and outdated dependencies.
- Confirm automated checks still run.
- Review collaborators and app access.
- Check whether setup instructions still work.
- Remove obsolete branches and stale automation carefully.
- Update release notes and known limitations.
- Confirm the license and security contact are still correct.
- Review links to external services and documentation.
- Check whether the project status still matches reality.

Not every project needs a monthly release. The schedule should match the project's risk and activity.

## 3. Keep the README honest

Update the README when:
- setup steps change;
- supported platforms change;
- a feature is removed or added;
- project status changes;
- a release introduces a migration step;
- a security or support policy changes.

Do not advertise features that are planned but not available. Mark experimental or unsupported areas clearly. A README that accurately describes limitations is more useful than one that promises everything.

## 4. Triage issues and pull requests

A practical triage process:
1. Identify duplicates and missing information.
2. Separate bugs, feature requests and questions.
3. Reproduce defects where possible.
4. Label and assign only when useful.
5. Close reports with an explanation.
6. Revisit old requests when project direction changes.

Do not leave contributors without context. If a report cannot be reproduced, explain what information is missing and what was tested.

## 5. Review dependencies

Dependency maintenance should include:
- checking security advisories;
- reviewing major version changes;
- reading release notes;
- updating lockfiles through the expected package manager;
- running tests after updates;
- removing unused dependencies;
- documenting compatibility changes.

Do not merge automated dependency updates blindly. Confirm that the package is used, that the update is appropriate and that the project still works.

## 6. Keep automation understandable

Automated workflows should have clear names, minimal permissions and owners who know why they exist. Review third-party actions and the events that trigger them.

Remove obsolete workflows only after confirming they are not used for releases, security or required checks. A workflow with a green badge is not necessarily useful if it no longer checks the right thing.

## 7. Use releases to communicate change

A release should identify the version, summarize user-visible changes, mention breaking changes and link to upgrade instructions when necessary.

Use tags consistently and avoid moving an already published release tag without a clear correction notice. See [Tags and releases](../git/tags-and-releases.md).

## 8. Review access and project settings

Periodically check:
- who has write or administrative access;
- which apps and workflows can access the repository;
- whether branch rules still match the project's risk;
- whether default branch and visibility are intentional;
- whether security reporting is configured;
- whether repository topics and description remain accurate.

Remove access when it is no longer needed, following the organization's process. Do not share personal tokens to make collaboration easier.

## 9. Archive or deprecate responsibly

If a project is no longer maintained, say so in the README and repository description. Explain whether users should migrate, whether security fixes will continue and where the final supported version can be found.

Archiving a repository is a significant signal; do not use it as a substitute for explaining the project's status. Before archiving, check whether issues, releases or documentation should remain accessible and whether users need a migration path.

## 10. A practical maintenance checklist

- [ ] Project purpose and status are current.
- [ ] Setup steps work from a clean environment.
- [ ] Issues and pull requests have been triaged.
- [ ] Dependencies and security alerts have been reviewed.
- [ ] Automated workflows still test the intended behavior.
- [ ] Workflow permissions are minimal.
- [ ] Collaborator and app access are appropriate.
- [ ] Release notes and migration steps are accurate.
- [ ] License and security contact are correct.
- [ ] External links and badges still work.
- [ ] Deprecated features and known limitations are documented.

## References

- [GitHub repository documentation](https://docs.github.com/en/repositories)
- [GitHub releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [GitHub Actions](https://docs.github.com/actions)
- [GitHub security features](https://docs.github.com/en/code-security)

---
[Back to GitHub index](README.md) · [Morrow home](../../README.md)
