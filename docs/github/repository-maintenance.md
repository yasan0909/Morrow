# Repository maintenance: keep a project healthy

A repository is easier to trust when its purpose, ownership, support status and release process are clear. Maintenance is not only fixing bugs; it is making the next change safer and easier.

## A monthly maintenance pass

- Review open issues and pull requests.
- Check dependency alerts and outdated dependencies.
- Confirm automated checks still run.
- Review collaborators and app access.
- Check whether setup instructions still work.
- Remove obsolete branches and stale automation carefully.
- Update release notes and known limitations.
- Confirm the license and security contact are still correct.

## Keep the README honest

Update the README when:
- setup steps change;
- supported platforms change;
- a feature is removed or added;
- project status changes;
- a release introduces a migration step.

Do not advertise features that are planned but not available. Mark experimental or unsupported areas clearly.

## Use releases to communicate change

A release should identify the version, summarize user-visible changes, mention breaking changes and link to upgrade instructions when necessary. Use tags consistently and avoid moving an already published release tag without a clear correction notice.

## Archive or deprecate responsibly

If a project is no longer maintained, say so in the README and repository description. Explain whether users should migrate, whether security fixes will continue and where the final supported version can be found. Archiving a repository is a significant signal; do not use it as a substitute for explaining the project's status.

## Keep automation understandable

Automated workflows should have clear names, minimal permissions and owners who know why they exist. Remove obsolete workflows only after confirming they are not used for releases, security or required checks.

## References

- [GitHub repository documentation](https://docs.github.com/en/repositories)
- [GitHub releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [GitHub Actions](https://docs.github.com/actions)
