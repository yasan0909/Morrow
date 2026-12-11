# Security basics for software projects

Security is part of ordinary maintenance. A small project still needs sensible handling of credentials, dependencies, permissions and reports. This guide gives a baseline, not a complete security audit.

## 1. Keep secrets out of Git

Never commit passwords, access tokens, private keys, signing keys or production connection strings.

- Put local secrets in environment variables or a local ignored file.
- Commit a safe `.env.example` containing variable names and placeholder values only.
- Add secret files to `.gitignore` before creating the first commit.
- Use repository or environment secrets for automation.
- Rotate a credential immediately if it may have been exposed.

Deleting a secret from the latest version does not remove it from previous commits, forks, caches or logs. Treat it as compromised and rotate it first. Then follow your organization's incident process to clean up history where appropriate.

## 2. Use least privilege

Give each person, app and workflow only the access it needs. Review collaborators and installed applications periodically. For Actions, set explicit `GITHUB_TOKEN` permissions and avoid write access when read access is enough.

A permission checklist:
- Does this person or workflow need access at all?
- Is read access enough?
- Can access be limited to one repository or environment?
- Is the permission temporary?
- Who reviews access when a person or integration is no longer needed?

## 3. Treat dependencies as part of your project

- Commit the package manager's lockfile when the ecosystem expects one.
- Update dependencies regularly.
- Read security advisories and release notes.
- Remove packages that are no longer needed.
- Understand transitive dependencies, not just direct ones.
- Use automated dependency alerts where available.

An automated alert is a signal to investigate, not proof that your application is exploitable. Check whether the affected code path is used and whether a safe update exists. Test the update before shipping it.

## 4. Protect the change process

Require review and automated checks for important branches where practical. Restrict who can change workflows and release settings. Be cautious when running untrusted pull-request code with privileged tokens or access to deployment environments.

For GitHub Actions:
- Set a minimal top-level `permissions` block.
- Grant additional permissions only to the job that needs them.
- Review third-party actions and pin them to a full commit SHA when supply-chain assurance matters.
- Do not expose secrets to code from untrusted forks.
- Avoid printing environment variables or credentials in logs.

## 5. Validate input and enforce authorization

Validate untrusted input at the server boundary. Authentication identifies a caller; authorization decides what that caller may do. Enforce authorization on the server for every protected action and resource. A hidden or disabled UI button is not a security boundary.

## 6. Report vulnerabilities responsibly

Do not publish exploit details or sensitive data in a public issue before the maintainer has had a chance to respond. Look for the repository's `SECURITY.md` or GitHub's private vulnerability reporting option. Include enough information to reproduce and assess the issue, but avoid unnecessary personal data.

## Quick checklist

- [ ] No secrets in tracked files, history or logs.
- [ ] A safe example configuration is provided.
- [ ] Access is limited to people and workflows that need it.
- [ ] Dependencies and lockfiles are maintained.
- [ ] CI permissions are explicit and minimal.
- [ ] Server-side authorization protects sensitive operations.
- [ ] A private vulnerability reporting route is documented.
- [ ] Releases and deployment credentials are protected.

## Official references

- [GitHub security features](https://docs.github.com/en/code-security)
- [About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning)
- [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
