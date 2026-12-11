# GitHub Actions workflow patterns: build automation that is easy to trust

A workflow is a YAML file that tells GitHub Actions when to run jobs and what those jobs should do. Start from the simplest workflow that provides useful feedback, then add complexity only when the project needs it.

## 1. Where workflows live and how they run

Workflow files belong in:

~~~text
.github/workflows/
~~~

Each workflow has:
- events that trigger it, such as push, pull_request or workflow_dispatch;
- jobs that run on runners;
- steps that run shell commands or actions;
- permissions that control the token's access;
- optional outputs, artifacts, caches and concurrency rules.

A workflow is versioned like any other repository file. Review changes to it carefully because it can run code and access repository resources.

## 2. Run checks on pull requests

A typical check workflow uses a pull-request event:

~~~yaml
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
~~~

This is a structural example, not a complete test pipeline. Replace the placeholder with commands that exist in the repository. Do not leave an echo command and assume the workflow tests the project.

## 3. Use a matrix when environments matter

A matrix runs a job with multiple values. For example, a library may test more than one supported Node.js version:

~~~yaml
strategy:
  matrix:
    node-version: [20, 22]
~~~

Only test versions the project actually supports. More matrix entries mean more runner time and more places a failure can occur. Use an include or exclude list only when the combinations are meaningful.

## 4. Separate jobs by responsibility

Common jobs include:
- lint and formatting;
- unit tests;
- integration tests;
- build or package validation;
- documentation checks;
- security analysis.

Jobs can run in parallel unless you use needs to express a dependency. Keep the workflow understandable; a complicated dependency graph can be harder to debug than a slightly slower pipeline.

Example dependency:

~~~yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Run lint here"

  test:
    needs: lint
    runs-on: ubuntu-latest
    steps:
      - run: echo "Run tests here"
~~~

The example shows the dependency structure only. Replace the placeholder commands with real project checks.

## 5. Control permissions at the smallest useful scope

Set a minimal permissions block. Grant write permissions only to the job that needs them.

~~~yaml
permissions:
  contents: read
~~~

If one job needs to create a release or update an issue, scope the extra permission to that job where possible. Do not give every job broad write access just because one step needs it.

Never expose deployment credentials to arbitrary code from a forked pull request. Treat workflow triggers and the code they execute as part of the security boundary.

## 6. Treat third-party actions as dependencies

An action can run code with the permissions available to its job. Before adding one:
- confirm it is necessary;
- review the publisher and repository;
- inspect the action's source and release history;
- understand what inputs and permissions it uses;
- pin to a full commit SHA when stronger supply-chain assurance is required;
- update the pinned version through a reviewed change.

A version tag is easier to read but can be moved by its publisher. A full commit SHA identifies a specific revision. Follow the organization's policy and balance maintainability with supply-chain risk.

## 7. Cache with care

Caching can speed up dependency installation, but a cache is not a source of truth. Use the ecosystem's supported cache key and keep lockfiles committed.

A cache key should change when relevant dependency inputs change. If a cache causes confusing failures, temporarily disable it to compare behavior. The workflow should still succeed from a clean environment.

Do not cache credentials, private keys or sensitive local state.

## 8. Use artifacts for outputs

Artifacts can preserve useful outputs such as test reports, screenshots from browser tests or packaged files. Decide:
- which files should be uploaded;
- whether they contain private data;
- how long they should be retained;
- who can access them;
- whether they are safe to distribute.

Do not upload entire workspace folders by default. Keep artifact contents narrow and intentional.

## 9. Avoid duplicate and outdated runs

Concurrency controls can cancel older runs when a newer commit makes them obsolete. This is useful for repeated pull-request checks, but be careful with deployment workflows: cancelling a deployment halfway through can leave a system in an uncertain state.

Use concurrency only after deciding whether the task is safe to cancel and whether a previous run can still be useful.

## 10. Diagnose failed runs

1. Open the workflow run.
2. Select the failed job.
3. Find the first meaningful error in the log.
4. Identify whether the failure is setup, dependency, test or environment related.
5. Reproduce the command locally if possible.
6. Fix the cause and rerun the workflow.
7. Confirm that the successful run belongs to the latest commit.

A red workflow does not always mean the source code is wrong. The runner, network, dependency registry or external service may be responsible. Record evidence before changing the workflow.

## 11. Common workflow design mistakes

| Mistake | Risk | Better approach |
|---|---|---|
| Broad token permissions | Unnecessary repository access | Start with read-only and add specific permissions |
| Running untrusted code with secrets | Credential exposure | Separate untrusted validation from privileged jobs |
| Placeholder commands left in CI | False confidence | Run real project checks |
| Too many matrix versions | Slow, noisy feedback | Test supported environments only |
| Cache treated as required data | Clean runs fail | Make cache optional |
| Giant workflow file | Hard to maintain | Separate clear responsibilities |
| Action versions never reviewed | Supply-chain drift | Review and update dependencies |
| Logs print environment values | Secret disclosure | Print only safe diagnostics |

## 12. Practice exercise

Create a workflow for a small project:

1. Add one command that checks formatting or tests.
2. Run it locally.
3. Add a pull_request workflow with read-only permissions.
4. Push a branch and inspect the run.
5. Add a second job only if it represents a separate responsibility.
6. Make the command fail intentionally in a test branch.
7. Confirm the failure is visible and understandable.
8. Restore the command and verify the latest run is green.

## Video and guided practice

- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — official walkthrough of a first workflow and how to test it.
- [GitHub Actions documentation](https://docs.github.com/actions) — current concepts and syntax.
- [GitHub Skills](https://skills.github.com/) — guided GitHub exercises.

## References

- [GitHub Actions documentation](https://docs.github.com/actions)
- [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [actions/checkout](https://github.com/actions/checkout)

---
[Back to Automation](README.md) · [Morrow home](../../README.md)
