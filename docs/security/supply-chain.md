# Software supply-chain security: dependencies, builds and provenance

<p align="center"><img src="../../assets/supply-chain.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d">
<title id="t">Trust every step of the supply chain</title><desc id="d">Dependencies and build systems lead to a release artifact whose source and provenance should be traceable.</desc>
<rect width="1200" height="230" rx="22" fill="#101b2b"/>
<g font-family="Inter,Segoe UI,Arial,sans-serif">
<text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text>
<text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Trust every step of the supply chain</text>
<g><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Source</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Dependencies</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Build</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Verify</text></g>
<g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M478 140h24m-8 -7 8 7-8 7"/><path d="M710 140h24m-8 -7 8 7-8 7"/></g>
<text x="42" y="204" fill="#a9bfd5" font-size="14">Lock inputs, review changes, protect credentials and record artifact provenance.</text>
</g></svg>" width="100%"></p>

Modern software depends on code, packages, build tools, actions, container images and services maintained by many organizations. A vulnerability or compromise anywhere in that chain can affect the final product.

Supply-chain security is not a single scanner. It is a set of practices that make dependencies visible, changes reviewable, builds reproducible where practical and releases traceable.

## 1. Know what you depend on

Maintain dependency manifests and lockfiles. The manifest describes intended dependencies; the lockfile records a resolved dependency graph for repeatable installation.

Use the package manager's reproducible installation command in CI. For example, Node projects commonly use npm ci when a committed lockfile is present. Do not regenerate lockfiles casually during a build.

Review:
- direct and transitive dependencies;
- runtime versus development dependencies;
- supported versions and maintenance status;
- license obligations;
- known vulnerabilities;
- package provenance and publisher identity;
- whether the package is actually needed.

A package with many downloads is not automatically safe. Popularity is one signal, not a security review.

## 2. Reduce dependency exposure

Every dependency adds maintenance and potential attack surface. Before adding one, ask:
- Can the platform already provide this capability?
- Is the package actively maintained?
- Does it have a clear security reporting process?
- Is its dependency tree reasonable?
- Does it execute install scripts?
- Does it request permissions or credentials it does not need?
- Can the project replace it if maintenance stops?

Prefer a small number of well-understood dependencies over a large collection of overlapping utilities.

## 3. Use lockfiles correctly

Commit the lockfile for applications where reproducible dependency resolution is expected. Review lockfile changes in pull requests; a small manifest edit can change many transitive packages.

Do not manually edit generated lockfile internals. Use the package manager to update dependencies, then inspect the resulting diff and run tests.

A lockfile improves repeatability but does not prove a package is safe. It records what was resolved, not whether that content is trustworthy.

## 4. Automate vulnerability visibility

Dependency alerts and scanners can identify known vulnerable versions. Treat findings as input to triage, not as an automatic statement that the whole application is exploitable or safe.

For each finding, determine:
1. Is the affected package present in the shipped product or only in development tooling?
2. Is the vulnerable code path reachable?
3. Is the vulnerable feature enabled?
4. Is a patched version available?
5. Does upgrading create compatibility or migration risks?
6. Is there a temporary mitigation while the upgrade is prepared?

Record the decision and its owner. Do not suppress a finding without a reason and a review date.

## 5. Protect CI dependencies and actions

CI workflows themselves are part of the supply chain. Review third-party actions and reusable workflows. Pin high-impact dependencies to reviewed immutable references when practical, and maintain a process to update those pins for security fixes.

Grant each job only the token permissions it needs. Avoid exposing secrets to code from untrusted forks. Treat workflow changes as security-sensitive code.

See [Advanced GitHub Actions](../automation/advanced-actions.md) for permissions, reusable workflows and untrusted pull-request handling.

## 6. Secrets are not configuration files

Do not commit passwords, access tokens, private keys or production connection strings. Use a secret manager or the hosting platform's protected secret store. Keep development examples clearly fake and non-functional.

If a secret is exposed:
1. revoke or rotate it immediately;
2. identify systems and accounts it could access;
3. review audit logs where available;
4. check whether the secret was copied into logs, artifacts or forks;
5. clean repository history if needed, with coordination;
6. document the incident and improve prevention.

Removing the string from the latest commit does not invalidate a leaked credential.

## 7. Build provenance and attestations

Provenance records can connect a build artifact to its source, build process and environment. Attestations can help a consumer verify claims about how an artifact was produced.

A useful provenance process should answer:
- Which source commit produced this artifact?
- Which workflow and builder ran?
- Which dependencies and inputs were used?
- Was the build performed in a trusted environment?
- Can the artifact be verified after publication?

Provenance is only as trustworthy as the identity and integrity of the build system producing it. It does not make malicious source code harmless.

## 8. Reproducible builds

A reproducible build produces the same output from the same declared inputs, within the project's defined environment and constraints. Perfect reproducibility can be difficult when timestamps, network downloads or platform differences affect outputs.

Start by:
- pinning toolchain versions;
- using lockfiles;
- avoiding untracked network dependencies during build;
- setting deterministic timestamps where supported;
- recording build parameters;
- comparing outputs in a clean environment.

Even partial reproducibility can make unexpected build changes easier to investigate.

## 9. Container image hygiene

For container-based projects:
- use trusted base images;
- pin image versions or digests according to policy;
- keep images minimal;
- avoid running as root where possible;
- scan images and their packages;
- exclude secrets from build context;
- rebuild when base images receive security fixes;
- verify the image actually deployed.

A tag such as latest is mutable and can resolve to different content over time. A digest identifies a specific image content, but teams still need an update process.

## 10. License and origin review

Security is not the only supply-chain concern. Check license compatibility, attribution obligations and the origin of copied code or assets. Keep records for third-party components and follow project policy for notices.

Do not assume code found in a public repository is automatically free of restrictions. Review its license and the terms attached to images, fonts, datasets and documentation.

## 11. A practical release gate

Before publishing a release, verify:

- [ ] Source commit and release tag are identified.
- [ ] Dependency manifests and lockfiles are reviewed.
- [ ] Tests and required security checks passed.
- [ ] Build artifact is produced in a controlled workflow.
- [ ] Artifact identity and provenance are recorded where supported.
- [ ] Secrets are not embedded in files, images or logs.
- [ ] License and attribution requirements are understood.
- [ ] Release notes describe important changes and known limitations.
- [ ] Deployment and rollback or recovery plans are available.

## Further reading

- [OWASP Software Component Verification Standard](https://scvs.owasp.org/)
- [OpenSSF Scorecard](https://scorecard.dev/)
- [SLSA framework](https://slsa.dev/)
- [GitHub dependency review](https://docs.github.com/code-security/supply-chain-security/understanding-your-software-supply-chain/about-dependency-review)
- [GitHub artifact attestations](https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations)

---
[Back to Security](README.md) · [Morrow home](../../README.md)
