# Tags, versions and releases: publish changes clearly

A tag gives a name to a particular point in Git history. Projects often use tags to mark versions such as v1.4.0. A GitHub Release is a separate hosting-platform feature associated with a tag and can provide release notes and downloadable assets.

A good release is more than a version label. It tells users what changed, whether they need to take action and what limitations remain.

## 1. Lightweight and annotated tags

A lightweight tag is a name pointing to a commit:

~~~bash
git tag v1.0.0
~~~

An annotated tag stores metadata, a message and tagger information. It is generally a better fit for published releases:

~~~bash
git tag -a v1.0.0 -m "Release 1.0.0"
git show v1.0.0
~~~

List tags:

~~~bash
git tag --list
git tag --sort=-version:refname
~~~

The version sort is useful when tags follow a consistent version scheme. If tags do not follow semantic versioning, sorting may not match the order you expect.

## 2. Tag a specific commit

You do not have to tag only the current HEAD. To mark a particular commit:

~~~bash
git tag -a v1.0.0 <commit-id> -m "Release 1.0.0"
~~~

Before tagging, confirm that the commit is the intended release candidate:

~~~bash
git show --stat <commit-id>
git log --oneline --decorate -10
git status
~~~

A release tag should point to a reviewed, tested commit. If a release requires generated artifacts, migrations or a clean working tree, document and verify those requirements first.

## 3. Publish tags

Publish one tag:

~~~bash
git push origin v1.0.0
~~~

Publish all local tags:

~~~bash
git push origin --tags
~~~

The second command may publish tags you did not intend to release. Prefer pushing one named tag when you are publishing a specific version.

To delete a local tag:

~~~bash
git tag -d v1.0.0
~~~

To delete a remote tag, a push deletion is possible, but treat it as a coordinated correction rather than ordinary cleanup. Users may already have fetched or relied on the tag.

## 4. Semantic Versioning

Semantic Versioning uses MAJOR.MINOR.PATCH for a declared public API:

- **MAJOR:** incompatible API changes;
- **MINOR:** backward-compatible functionality;
- **PATCH:** backward-compatible bug fixes.

For example, changing 2.3.4 to 2.3.5 signals a patch release under SemVer. A pre-release identifier such as 2.4.0-rc.1 identifies a release candidate.

SemVer only works when a project clearly defines its public API and compatibility promises. A project may use another versioning scheme; explain it in the documentation.

### What counts as a breaking change?

A change is breaking when a supported user or integration must change how it uses the project. Examples can include removing a public method, changing a required configuration key, altering a response format or changing a documented command's behavior.

A change is not automatically non-breaking because it only adds a field or option. Strict clients, generated SDKs and scripts can fail when unexpected fields or behavior appear. Consider the actual compatibility contract.

## 5. Git tags versus GitHub Releases

| Git tag | GitHub Release |
|---|---|
| Lives in Git history | Lives as a GitHub platform record |
| Names a specific commit | Is associated with a tag |
| Can be created and pushed with Git | Can include formatted notes and assets |
| Exists independently of GitHub | Depends on the hosting platform |

Creating a GitHub Release does not replace the underlying Git tag. A release page can make a version easier to discover, but the tag is what identifies the source commit.

## 6. Write useful release notes

A release note should help users decide whether and how to upgrade. Include:

1. **Summary:** what this release is for.
2. **Highlights:** the most meaningful user-visible changes.
3. **Fixes:** important defects resolved.
4. **Breaking changes:** incompatible behavior and migration instructions.
5. **Upgrade steps:** commands or configuration changes required.
6. **Known issues:** limitations users should understand.
7. **Contributors:** credit where appropriate.
8. **Compare link:** link to the previous version or change range when useful.

Avoid dumping every commit subject into the release notes. Group related changes by user impact and explain the practical consequence.

Example structure:

~~~markdown
## Highlights
- Add CSV export to task lists.
- Improve startup diagnostics.

## Fixes
- Handle empty search input without an error.

## Upgrade notes
- No configuration changes are required.

## Known limitations
- Large exports may take longer on low-memory devices.
~~~

This is a fictional example. Only publish statements that are true for the release being shipped.

## 7. A repeatable release checklist

- [ ] The target commit is reviewed.
- [ ] Required tests and checks passed.
- [ ] Version number follows the project's policy.
- [ ] Documentation and migration notes are updated.
- [ ] No credentials or private artifacts are included.
- [ ] The tag points to the intended commit.
- [ ] Release notes describe user-visible changes.
- [ ] Downloadable assets are built from the tagged source.
- [ ] The release is announced in the project's normal channel.
- [ ] The next development version or milestone is clear.

For projects with automated releases, make sure the workflow uses minimal permissions and does not expose signing or publishing credentials to untrusted code.

## 8. Avoid moving published release tags

Changing a tag after users have downloaded or depended on it can make the same version name point to different source. Prefer publishing a new version. If a release tag must be corrected, clearly communicate the change and its impact.

Do not delete and recreate a public tag silently. Package registries, build caches and users' local clones may retain the original object.

## 9. Troubleshooting

| Symptom | Likely cause | What to inspect |
|---|---|---|
| Tag is not visible on GitHub | It was created locally but not pushed | Push the named tag |
| Release points to wrong commit | Wrong tag target selected | Inspect tag and commit metadata |
| Version sort looks strange | Inconsistent tag naming | Standardize version format |
| Release notes omit important change | Notes were generated without review | Organize by user impact |
| Users report incompatible behavior | Compatibility contract was unclear | Document the break and migration path |

## Video and visual learning

- [GitHub for Beginners: GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — official video showing an automated workflow; useful background for release automation.
- [GitHub Releases documentation](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) — official explanation of release records and assets.
- [Semantic Versioning](https://semver.org/) — the specification and examples.

## Sources

- [Git: git-tag](https://git-scm.com/docs/git-tag)
- [GitHub: About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
