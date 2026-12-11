# GitHub Actions workflow patterns

A workflow is a YAML file that tells GitHub Actions when to run jobs and what those jobs should do. Start from the simplest workflow that provides useful feedback, then add complexity only when the project needs it.

## Where workflows live

Workflow files belong in:

```text
.github/workflows/
```

Each workflow has:
- **Events** that trigger it, such as `push`, `pull_request` or `workflow_dispatch`;
- **Jobs** that run on runners;
- **Steps** that run shell commands or actions;
- **Permissions** that control the token's access.

## Run checks on pull requests

A typical check workflow uses a pull-request event:

```yaml
name: Checks

on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run project checks
        run: |
          echo "Replace this with the project's documented check command"
```

This is a structural example, not a complete test pipeline. Replace the placeholder with commands that exist in the repository.

## Use a matrix when environments matter

A matrix runs a job with multiple values. For example, a library may test more than one supported Node.js version:

```yaml
strategy:
  matrix:
    node-version: [20, 22]
```

Only test versions the project actually supports. More matrix entries mean more runner time and more places a failure can occur.

## Separate jobs by responsibility

Common jobs include:
- lint and formatting;
- unit tests;
- integration tests;
- build/package validation;
- documentation checks.

Jobs can run in parallel unless you use `needs` to express a dependency. Keep the workflow understandable; a complicated dependency graph can be harder to debug than a slightly slower pipeline.

## Permissions and untrusted code

Set a minimal `permissions` block. Grant write permissions only to the job that needs them. Never expose deployment credentials to arbitrary code from a forked pull request. Treat third-party actions as dependencies: review their source and pin to a full commit SHA when stronger supply-chain assurance is required.

## Cache with care

Caching can speed up dependency installation, but a cache is not a source of truth. Use the ecosystem's supported cache key and keep lockfiles committed. If a cache causes confusing failures, temporarily disable it to compare behavior.

## Diagnose failed runs

1. Open the workflow run.
2. Select the failed job.
3. Find the first meaningful error in the log.
4. Identify whether the failure is setup, dependency, test or environment related.
5. Reproduce the command locally if possible.
6. Fix the cause and rerun the workflow.

## References

- [GitHub Actions documentation](https://docs.github.com/actions)
- [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
