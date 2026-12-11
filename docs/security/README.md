# Security for software projects: build safer defaults into everyday work

Security is part of ordinary engineering and maintenance. A small project still needs sensible handling of credentials, dependencies, permissions, input validation and vulnerability reports. This guide provides a practical baseline, not a complete security audit or certification.

<p align="center">
  <img src="../../assets/security-boundaries.svg" alt="Security boundaries between users, application services, secrets and external dependencies" width="100%">
</p>

## 1. Start with a threat-aware mindset

For a current overview of common web application risks, consult the [OWASP Top 10](https://owasp.org/projects/top-ten). The 2025 edition is the current release listed by OWASP at the time this guide was updated. It is an awareness and prioritization resource, not a complete security checklist or proof that an application is safe.

Before choosing a control, identify:
- what data or capability needs protection;
- who or what should be allowed to access it;
- what could go wrong;
- where trust changes, such as an API boundary or third-party integration;
- how you would notice and respond to a failure.

Security is not a checklist that can be completed once. Dependencies, users, permissions and deployment environments change. Revisit important controls when the system changes.

## 2. Keep secrets out of Git

Never commit passwords, access tokens, private keys, signing keys or production connection strings.

- Put local secrets in environment variables or a local ignored file.
- Commit a safe .env.example containing variable names and placeholder values only.
- Add secret files to .gitignore before creating the first commit.
- Use repository or environment secrets for automation.
- Rotate a credential immediately if it may have been exposed.
- Avoid putting credentials in screenshots, logs, issue reports or command history.

Deleting a secret from the latest version does not remove it from previous commits, forks, caches or logs. Treat it as compromised and rotate it first. Then follow the organization's incident process to clean up history where appropriate.

### Safe example configuration

~~~text
API_BASE_URL=https://api.example.invalid
API_TOKEN=replace-with-a-local-secret
~~~

The values above are placeholders. Never paste a real token into a public template or example.

## 3. Use least privilege

Give each person, app and workflow only the access it needs. Review collaborators and installed applications periodically.

A permission checklist:
- Does this person or workflow need access at all?
- Is read access enough?
- Can access be limited to one repository or environment?
- Is the permission temporary?
- Who reviews access when a person or integration is no longer needed?
- Can a short-lived credential replace a long-lived secret?

For GitHub Actions, set explicit GITHUB_TOKEN permissions and avoid write access when read access is enough. Grant additional permissions only to the job that needs them.

## 4. Treat dependencies as part of your project

A dependency is code your project relies on, whether you imported it directly or it arrived through another package.

- Commit the package manager's lockfile when the ecosystem expects one.
- Update dependencies regularly.
- Read security advisories and release notes.
- Remove packages that are no longer needed.
- Understand transitive dependencies, not just direct ones.
- Use automated dependency alerts where available.
- Prefer well-maintained packages with clear ownership and release practices.

An automated alert is a signal to investigate, not proof that your application is exploitable. Check whether the affected code path is used, whether the vulnerable version is actually installed and whether a safe update exists. Test the update before shipping it.

## 5. Protect the change process

Require review and automated checks for important branches where practical. Restrict who can change workflows and release settings. Be cautious when running untrusted pull-request code with privileged tokens or access to deployment environments.

For GitHub Actions:
- Set a minimal top-level permissions block.
- Grant additional permissions only to the job that needs them.
- Review third-party actions and pin them to a full commit SHA when supply-chain assurance matters.
- Do not expose secrets to code from untrusted forks.
- Avoid printing environment variables or credentials in logs.
- Protect release and deployment workflows from untrusted triggers.

## 6. Validate input and enforce authorization

Validation asks whether input has the expected shape and values. Authorization asks whether this caller may perform this action on this resource. Authentication identifies the caller; authorization decides what that caller is allowed to do.

Validate untrusted input at the server boundary. Enforce authorization on the server for every protected action and resource. A hidden or disabled UI button is not a security boundary.

Consider:
- missing, empty and oversized input;
- unexpected types and encodings;
- permission changes after a session begins;
- access to another user's resource;
- rate limits and repeated requests;
- safe error messages that do not reveal internal details.

## 7. Protect data throughout its lifecycle

Think about data when it is collected, processed, stored, logged, exported and deleted.

Ask:
- Is this data necessary?
- Who can access it?
- How long is it retained?
- Is it encrypted in transit and at rest where appropriate?
- Could it appear in logs, analytics or backups?
- How can a user request correction or deletion?
- Are test and production data kept separate?

Do not use real personal or customer data in public examples or screenshots. Use synthetic data for demonstrations.

## 8. Handle errors without leaking information

A user-facing error should help someone recover without revealing internal implementation details.

Avoid exposing:
- stack traces in public production responses;
- database connection strings;
- secret values;
- internal network topology;
- private file paths;
- detailed authorization state that could help an attacker.

Keep diagnostic detail in access-controlled logs. Redact sensitive values before storing logs, and define retention appropriate to the system.

## 9. Report vulnerabilities responsibly

Do not publish exploit details or sensitive data in a public issue before the maintainer has had a chance to respond. Look for the repository's SECURITY.md or GitHub's private vulnerability reporting option.

A useful report includes:
- affected component and version;
- impact and affected configuration;
- safe reproduction details;
- evidence that avoids unnecessary private data;
- a way for maintainers to ask follow-up questions.

Give maintainers reasonable time to investigate and coordinate disclosure. Do not test against systems you do not own or have explicit permission to assess.

## 10. A practical security review

For a small web application, review these boundaries:

| Area | Questions |
|---|---|
| Identity | How are users authenticated? |
| Authorization | Is each protected action checked server-side? |
| Input | Are all untrusted inputs validated? |
| Data | Is sensitive information minimized and protected? |
| Secrets | Are credentials outside source control and logs? |
| Dependencies | Are versions, updates and advisories reviewed? |
| Automation | Do workflows have minimal permissions? |
| Operations | Are errors, logs and incident procedures safe? |
| Reporting | Is there a private vulnerability route? |

This is a review aid, not proof that an application is secure.

## 11. Quick checklist

- [ ] No secrets in tracked files, history or logs.
- [ ] A safe example configuration is provided.
- [ ] Access is limited to people and workflows that need it.
- [ ] Dependencies and lockfiles are maintained.
- [ ] CI permissions are explicit and minimal.
- [ ] Server-side authorization protects sensitive operations.
- [ ] Input validation occurs at trust boundaries.
- [ ] Logs and errors avoid leaking private information.
- [ ] A private vulnerability reporting route is documented.
- [ ] Releases and deployment credentials are protected.

## 12. Practice exercise

In a repository you own:
1. Search for accidental secret-like values without copying them into a public report.
2. Confirm local environment files are ignored.
3. Check that the example configuration contains placeholders only.
4. Review the workflow permissions.
5. Identify one endpoint that receives untrusted input.
6. Confirm the server validates input and authorizes the requested action.
7. Document the private vulnerability reporting route.

Do not test security controls against someone else's service without permission.

## Video and guided learning

<p align="center"><a href="https://www.youtube.com/watch?v=yGOXewm3DsA"><img src="https://img.youtube.com/vi/yGOXewm3DsA/hqdefault.jpg" width="72%" alt="Watch the OWASP Foundation introduction to the OWASP Top 10 2025"></a></p>

- [OWASP Top 10: 2025 overview](https://www.youtube.com/watch?v=yGOXewm3DsA) — an OWASP Foundation presentation explaining the current awareness categories.
- [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) — practical official guidance for workflow security.
- [OWASP Top 10](https://owasp.org/projects/top-ten/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — concise, implementation-oriented security references.
- [GitHub Code Security](https://docs.github.com/en/code-security) — official guides to repository security features.

## Official references

- [GitHub security features](https://docs.github.com/en/code-security)
- [About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning)
- [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)

---
[Back to Morrow home](../../README.md)
