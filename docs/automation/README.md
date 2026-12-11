# Automation and continuous integration

Automation makes repeatable work happen consistently. Continuous integration (CI) usually means running checks against proposed changes so problems are found before they reach the default branch.

## Start with the smallest useful checks

For many repositories, a sensible first workflow is:

1. Check out the repository.
2. Install the project's dependencies using its documented method.
3. Run formatting or lint checks.
4. Run tests.
5. Report failure clearly.

Do not add a complicated pipeline before the project has reliable local commands. CI should run the same checks contributors can run on their own machines.

## A minimal GitHub Actions example

Save this as `.github/workflows/ci.yml`. It is an illustrative workflow for a Node.js project that has `npm ci` and `npm test` scripts in `package.json`. It is not suitable unchanged for every project.

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Check out source
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test
```

Before using this example in a production repository, check the current major versions and recommended configuration of each action in its official repository. Pinning actions to full commit SHAs offers stronger supply-chain assurance than relying only on a mutable version tag.

## Understand the workflow

- A **workflow** is a YAML file in `.github/workflows/`.
- An **event** such as `push` or `pull_request` triggers it.
- A **job** runs on a runner and contains steps.
- A **step** can run a shell command or use an action.
- A **runner** is the machine environment executing the job.

## Permissions and secrets

Start with the least permissions the workflow needs. The example grants read access to repository contents only. Add permissions explicitly when a job needs them.

Store credentials in GitHub Actions secrets or an appropriate external secret manager; never hard-code them in workflow files. Do not print secrets to logs. Be especially careful with workflows triggered by pull requests from forks: untrusted code must not receive privileged credentials.

## Make CI maintainable

- Cache dependencies only when it saves meaningful time.
- Use lockfiles and reproducible install commands.
- Separate fast checks from slow integration tests when that improves feedback.
- Make failures actionable; avoid hiding errors with broad `|| true` patterns.
- Review third-party actions and their permissions.
- Cancel superseded runs when appropriate.
- Test workflow changes in a branch before relying on them.

For more examples of pull-request checks, matrices, job permissions and caching, see [GitHub Actions workflow patterns](workflow-patterns.md).\n\n## When a workflow fails

Open the failed run, select the failed job and inspect the first meaningful error rather than only the final “process completed with exit code” line. Check whether the failure is in dependency installation, configuration, tests or the runner environment. Reproduce the same command locally when possible.

## Official references

- [GitHub Actions documentation](https://docs.github.com/actions)
- [Understanding GitHub Actions](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions)
- [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
