# Release management: make versions understandable and repeatable

<p align="center"><img src="../../assets/release-flow.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d"><title id="t">A release should be traceable</title><desc id="d">A release flow validates a source commit, builds and verifies an artifact, publishes notes and checks the result.</desc><rect width="1200" height="230" rx="22" fill="#101b2b"/><g font-family="Inter,Segoe UI,Arial,sans-serif"><text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text><text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">A release should be traceable</text><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Source</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Validate</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Artifact</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Release</text><g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/></g><text x="42" y="204" fill="#a9bfd5" font-size="14">Promote the verified artifact; do not silently rebuild a different output after approval.</text></g></svg>" width="100%"></p>

A release is more than creating a tag. It is a named, traceable snapshot of software with a clear change summary, known compatibility expectations and a way for users to obtain the right artifact.

## 1. Decide what a release means

Before choosing a versioning scheme, define:
- what users receive;
- how compatibility is communicated;
- how urgent fixes are published;
- whether multiple supported release lines exist;
- how long older versions receive support;
- who approves a release.

A library, a mobile app and an internal service may need different release policies. The version number should communicate the project's actual compatibility promise.

## 2. Semantic Versioning

Semantic Versioning uses MAJOR.MINOR.PATCH for software with a declared public API:

- MAJOR: incompatible public API changes;
- MINOR: backward-compatible functionality;
- PATCH: backward-compatible bug fixes.

Pre-release identifiers and build metadata can add detail. SemVer only works when the project defines what its public API is and applies compatibility rules consistently. A project that has no stable public API should explain its own versioning policy rather than using SemVer labels without meaning.

## 3. Prepare the release

A repeatable preparation checklist:
1. Confirm the target commit and release scope.
2. Review merged pull requests and unresolved blockers.
3. Run required tests and security checks.
4. Update version metadata where applicable.
5. Prepare release notes with user-facing changes.
6. Check migration and compatibility notes.
7. Verify artifacts and checksums when provided.
8. Confirm support and rollback plans.

Do not silently include unrelated changes at the last minute. If the release scope changes, rerun the relevant validation.

## 4. Tags and GitHub Releases

A Git tag identifies a point in history. An annotated tag can include a message and tagger metadata:

~~~bash
git tag -a v1.4.0 -m "Release v1.4.0"
git show v1.4.0
git push origin v1.4.0
~~~

Use the project's tag naming convention. Before publishing, verify that the tag points to the intended commit. A GitHub Release can then attach notes and downloadable assets to that tag.

Do not move an already published release tag casually. Users may have downloaded artifacts or based work on the original commit. If a release is wrong, document the correction and publish a new version according to the project's policy.

## 5. Write release notes for users

Good release notes answer:
- What changed?
- Why does it matter?
- Is there a migration or configuration change?
- Are there known limitations?
- Which issues or pull requests provide more context?

Group notes by categories such as Added, Changed, Fixed, Security and Deprecated. Avoid dumping every commit subject into the release notes without explaining the user impact.

## 6. Build once, promote the same artifact

For projects with build artifacts, prefer a pipeline that builds once, verifies the output and promotes that same artifact through publication and deployment. Rebuilding separately for production can produce a different result from the one tested.

Record the source commit, toolchain, build workflow and artifact identity. See [advanced GitHub Actions](../automation/advanced-actions.md) and [supply-chain security](../security/supply-chain.md).

## 7. Backward compatibility and migrations

A release may require users to change configuration, data or API usage. Explain:
- supported upgrade path;
- removed or deprecated features;
- required migration steps;
- expected downtime, if any;
- backup requirements;
- how to verify the upgrade;
- what rollback can and cannot restore.

A database migration can make a code rollback unsafe. Test the upgrade and recovery path with representative data before publishing.

## 8. Hotfixes and maintenance branches

A hotfix should be narrow, traceable and tested against the affected release line. If multiple branches are supported, define how the fix is propagated so that one line does not remain vulnerable or broken.

Cherry-picking a fix can be useful, but verify that the target branch has compatible surrounding code. The same patch may need adaptation rather than a mechanical copy.

## 9. Release checklist

- [ ] Release scope and target commit are known.
- [ ] Version follows the published policy.
- [ ] Required tests and checks passed.
- [ ] Tag points to the intended commit.
- [ ] Release notes explain user impact.
- [ ] Migration and compatibility notes are included.
- [ ] Artifacts are traceable to source.
- [ ] Security and license checks are complete.
- [ ] Support and rollback expectations are clear.
- [ ] Post-release verification is assigned.

## Further reading

- [GitHub: About releases](https://docs.github.com/repositories/releasing-projects-on-github/about-releases)
- [GitHub: Managing releases](https://docs.github.com/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)

---
[Back to GitHub](README.md) · [Morrow home](../../README.md)
