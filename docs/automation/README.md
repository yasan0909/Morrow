# Automation and continuous integration: make repeatable work dependable

Automation makes repeatable work happen consistently. Continuous integration (CI) usually means running checks against proposed changes so problems are found before they reach the default branch. Continuous delivery and deployment extend the process toward producing or releasing software.

Automation is valuable when it improves feedback, reduces manual mistakes or makes a process reproducible. It is not valuable merely because a repository has many workflow files.

<p align="center">
  <img src="../../assets/ci-pipeline.svg" alt="Continuous integration pipeline from event through checks and results" width="100%">
</p>

## 1. Start with the process, not the YAML

Before writing a workflow, answer:

- What event should start the automation?
- What exact task should it perform?
- What command already works locally?
- What inputs and credentials does it need?
- What should happen when a step fails?
- Who owns the workflow when it breaks?

A sensible first CI workflow often does this:

1. Check out the repository.
2. Install the project's dependencies using its documented method.
3. Run formatting or lint checks.
4. Run tests.
5. Build or validate the project.
6. Report failure clearly.

Do not add a complicated pipeline before the project has reliable local commands. CI should run the same checks contributors can run on their own machines.

## 2. Understand GitHub Actions building blocks

A workflow is a YAML file stored in .github/workflows/.

| Concept | Meaning | Example |
|---|---|---|
| Workflow | The complete automation definition | ci.yml |
| Event | A trigger that starts a workflow | push, pull_request, schedule |
| Job | A group of steps on a runner | test |
| Runner | The environment executing a job | ubuntu-latest |
| Step | A command or reusable action | npm test |
| Action | A packaged unit of automation | actions/checkout |
| Artifact | A file saved from a workflow run | test report or build output |
| Secret | A protected value made available to a workflow | deployment credential |

A workflow can contain several jobs. Jobs may run in parallel unless dependencies are expressed with needs. Steps inside one job run in order.

## 3. A minimal GitHub Actions example

Save this as .github/workflows/ci.yml. It is an illustrative workflow for a Node.js project that has npm ci and npm test scripts in package.json. It is not suitable unchanged for every project.

~~~yaml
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
~~~

Before using this example in production, check the current major versions and recommended configuration of each action in its official repository. Pinning actions to full commit SHAs offers stronger supply-chain assurance than relying only on a mutable version tag.

The workflow assumes:
- package.json defines a test script;
- a lockfile is committed;
- the project supports the chosen Node.js version;
- the commands work in a clean checkout.

If any assumption is false, adapt the workflow rather than copying it blindly.

## 4. Choose triggers deliberately

Common events include:
- push: run after commits are pushed to selected branches;
- pull_request: validate proposed changes;
- workflow_dispatch: allow a manual run;
- schedule: run at a defined interval;
- release: respond to a release event.

Avoid running expensive jobs on every event if they do not need to run. At the same time, do not omit checks from the event that protects the default branch.

Scheduled workflows use UTC and can be delayed during periods of high load. Do not rely on a scheduled workflow as an exact-time alert or emergency response mechanism.

## 5. Permissions: begin with least privilege

Set the smallest GITHUB_TOKEN permissions the workflow needs. The example grants read access to repository contents only. Add permissions explicitly when a job needs them.

~~~yaml
permissions:
  contents: read
~~~

If a job must publish a package, create a release or update an issue, grant only the required permission and preferably scope it to that job.

Be especially careful with workflows triggered by pull requests from forks. Untrusted code must not receive privileged credentials. A workflow that checks out and executes an external contributor's code should not also have broad write permissions or access to deployment secrets.

## 6. Secrets and environment variables

Store credentials in GitHub Actions secrets or an appropriate external secret manager; never hard-code them in workflow files. Do not print secrets to logs.

Separate:
- non-sensitive configuration, which may be an ordinary variable;
- credentials, which must be protected;
- environment-specific values, which may belong to a protected environment;
- temporary credentials, which should expire when possible.

Never assume that masking makes it safe to print arbitrary secret-derived data. Avoid commands that echo environment variables, tokens or private configuration.

## 7. Make CI maintainable

- Cache dependencies only when it saves meaningful time.
- Use lockfiles and reproducible install commands.
- Separate fast checks from slow integration tests when that improves feedback.
- Make failures actionable; avoid hiding errors with broad patterns that ignore failures.
- Review third-party actions and their permissions.
- Cancel superseded runs when appropriate.
- Test workflow changes in a branch before relying on them.
- Give workflows clear names and assign an owner.
- Remove obsolete automation only after checking that no release or security process depends on it.

## 8. Understand artifacts and caches

An artifact is output from a workflow run that you may want to inspect or pass to another job. A cache is intended to speed up future runs by reusing data such as downloaded dependencies.

They are not interchangeable:

| Artifact | Cache |
|---|---|
| Stores output you want to retrieve or share | Reuses data to speed up later jobs |
| Often tied to a specific workflow run | Recreated when the cache key changes or expires |
| Can be used for reports and build packages | Should not be the only copy of required data |
| May have retention settings | May be evicted |

Never rely on a cache as the source of truth for dependencies or build output. The workflow must still work when the cache is empty.

## 9. When a workflow fails

Open the failed run, select the failed job and inspect the first meaningful error rather than only the final “process completed with exit code” line.

A useful diagnosis sequence:

1. Identify the failing workflow and exact commit.
2. Open the failed job.
3. Find the first meaningful error in the log.
4. Decide whether it is setup, dependency, configuration, test or runner related.
5. Reproduce the same command locally when possible.
6. Change one cause at a time.
7. Rerun the workflow and verify the latest commit.

Do not assume the last line of the log explains the root cause. It often only reports that an earlier step failed.

## 10. A practical CI maturity path

| Stage | What to add | Why |
|---|---|---|
| 1. Repeatable local checks | Documented format, lint and test commands | Contributors can reproduce results |
| 2. Pull request checks | Run core checks on proposed changes | Catch regressions before merge |
| 3. Build validation | Verify the project can be packaged | Catch missing files and build errors |
| 4. Integration tests | Test important service boundaries | Find issues unit tests cannot see |
| 5. Security checks | Dependency and secret scanning where appropriate | Reduce preventable exposure |
| 6. Release automation | Produce versioned artifacts with controlled permissions | Make releases repeatable |
| 7. Observability | Retain useful logs and failure context | Make incidents easier to diagnose |

Do not treat this as a mandatory ladder. A small project may not need every stage. Add automation when it answers a real risk or repeated task.

## 11. Practice exercise

In a disposable repository:
1. Add a test command that works locally.
2. Create a workflow that runs it on pull requests.
3. Push a branch and open a pull request.
4. Inspect the workflow run and job log.
5. Make a deliberate harmless test failure.
6. Confirm that the workflow reports failure.
7. Fix the test and verify a successful run.

The exercise is complete when you can identify the exact command CI ran and the reason a failed run stopped.

## Video and guided practice

- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — official video introducing CI concepts and building a first workflow.
- [GitHub Actions documentation](https://docs.github.com/actions) — official guides and workflow syntax.
- [GitHub Skills](https://skills.github.com/) — practical learning tasks hosted on GitHub.

## Official references

- [GitHub Actions documentation](https://docs.github.com/actions)
- [Understanding GitHub Actions](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions)
- [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)

---
[Back to Morrow home](../../README.md)
