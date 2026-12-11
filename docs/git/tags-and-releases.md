# Tags, versions and releases

A tag gives a name to a particular point in Git history. Projects often use tags to mark releases such as `v1.4.0`.

## Create and inspect tags

A lightweight tag is simply a name for a commit:

```bash
git tag v1.0.0
```

An annotated tag stores metadata and a message. It is generally preferred for releases:

```bash
git tag -a v1.0.0 -m "Release 1.0.0"
git show v1.0.0
git tag --list
```

Create a tag for a specific commit when needed:

```bash
git tag -a v1.0.0 <commit-id> -m "Release 1.0.0"
```

## Publish tags

```bash
git push origin v1.0.0
git push origin --tags
```

The first command publishes one tag. The second publishes all tags that are not already present on the remote; check what you intend to publish before using it.

## Semantic Versioning

Semantic Versioning uses `MAJOR.MINOR.PATCH` for a declared public API:

- **MAJOR:** incompatible API changes;
- **MINOR:** backward-compatible functionality;
- **PATCH:** backward-compatible bug fixes.

For example, moving from `2.3.4` to `2.3.5` signals a patch release under SemVer. Pre-release identifiers such as `2.4.0-rc.1` identify a release candidate.

SemVer only works when a project clearly defines its public API and compatibility promises. A project may use another versioning scheme; explain it in the documentation.

## Git tags versus GitHub Releases

A Git tag belongs to Git history. A GitHub Release is a GitHub feature associated with a tag and can include release notes and downloadable assets. Creating a release does not replace the underlying tag.

A useful release note tells users:
- what changed;
- whether an upgrade needs a manual step;
- whether anything is incompatible;
- which known issues remain;
- where to report problems.

## Avoid moving published release tags

Changing a tag after users have downloaded or depended on it can make the same version name point to different source. Prefer publishing a new version. If a release tag must be corrected, clearly communicate the change and its impact.

## References

- [Git tag documentation](https://git-scm.com/docs/git-tag)
- [GitHub: About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [Semantic Versioning](https://semver.org/)
