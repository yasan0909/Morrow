# Advanced GitHub Actions: reusable workflows, matrices, environments and safe releases

<p align="center"><img src="../../assets/actions-workflow-model.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d">
<title id="t">A dependable CI workflow</title><desc id="d">A CI workflow validates source, builds, tests, publishes artifacts and deploys through controlled gates.</desc>
<rect width="1200" height="230" rx="22" fill="#101b2b"/>
<g font-family="Inter,Segoe UI,Arial,sans-serif">
<text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text>
<text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">A dependable CI workflow</text>
<g><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Trigger</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Validate</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Build + test</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Release</text></g>
<g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M478 140h24m-8 -7 8 7-8 7"/><path d="M710 140h24m-8 -7 8 7-8 7"/></g>
<text x="42" y="204" fill="#a9bfd5" font-size="14">Keep permissions minimal and promote the same verified artifact between environments.</text>
</g></svg>" width="100%"></p>

A workflow that runs one command is easy to understand. A production workflow must also handle different platforms, dependencies, permissions, secrets, concurrency, deployment approvals and failures. This chapter explains the design decisions behind those features.

Examples use GitHub Actions YAML. Adapt action versions, runtime versions and deployment commands to the actual project. Never copy a deployment example without reviewing its permissions and trust boundaries.

## 1. Start with the smallest useful workflow

A workflow should have a clear trigger, a small set of jobs and explicit permissions.

~~~yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Check out source
        uses: actions/checkout@v4
      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm test
~~~

This is an illustrative baseline, not a promise that these major action versions or runtime versions will remain current forever. Check the action's official release notes and the project's supported runtime policy before adopting it.

## 2. Understand the workflow hierarchy

| Level | Role | Typical responsibility |
|---|---|---|
| Workflow | YAML file triggered by an event | Defines the overall automation |
| Job | Runs on a runner | Groups steps that share a runner |
| Step | Action or shell command | Performs one operation |
| Action | Reusable step implementation | Packages a repeatable task |
| Reusable workflow | Called workflow | Shares a complete job-level process |

Jobs run in parallel by default unless dependencies are declared with needs. Steps within one job run sequentially on the same runner. Files created in one job are not automatically available in another job; use artifacts or another explicit transfer mechanism.

## 3. Use a matrix for meaningful combinations

A matrix is useful when the same test needs to run across supported runtime versions or operating systems.

~~~yaml
jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [20, 22]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
      - run: npm ci
      - run: npm test
~~~

A matrix multiplies jobs. Two operating systems and two runtime versions create four jobs. Add combinations only when they represent supported environments. Avoid a large matrix that spends time and money testing configurations the project does not claim to support.

Useful controls include:
- fail-fast: whether one failing combination cancels others;
- max-parallel: limits simultaneous jobs;
- include: adds a special combination or metadata;
- exclude: removes unsupported combinations.

## 4. Reusable workflows

Reusable workflows reduce duplicated job definitions. The called workflow declares workflow_call:

~~~yaml
name: Shared checks
on:
  workflow_call:
    inputs:
      node-version:
        required: false
        type: string
        default: "22"
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ inputs.node-version }}
      - run: npm ci
      - run: npm test
~~~

A caller can invoke it:

~~~yaml
jobs:
  checks:
    uses: ./.github/workflows/shared-checks.yml
    with:
      node-version: "22"
~~~

Reusable workflows are called at the job level, not as a normal step. Keep their inputs explicit, document defaults and avoid giving them permissions they do not need.

For cross-repository reuse, pin the called workflow to a reviewed commit SHA when supply-chain integrity matters. A moving branch or tag can change behavior without a change in the caller repository.

## 5. Artifacts and caches are different

Artifacts preserve outputs from a run: test reports, packages, coverage reports or diagnostic bundles. Caches accelerate later runs by reusing dependencies or build data. A cache is an optimization, not a reliable record of a release output.

A safe artifact flow:
1. Build the output.
2. Upload it with a clear name and retention policy.
3. Download it in a later job when required.
4. Verify its identity and integrity before release.
5. Avoid storing secrets or private user data in artifacts.

Cache keys should include inputs that affect the cached result, such as lockfiles, runtime versions or operating system. If the cache key is too broad, stale or incompatible content may be reused. If it is too narrow, cache hits become rare.

## 6. Job outputs and explicit data flow

Use job outputs for small values such as a version string or a decision. Do not use outputs as a substitute for artifact storage.

~~~yaml
jobs:
  prepare:
    runs-on: ubuntu-latest
    outputs:
      should-release: \${{ steps.check.outputs.release }}
    steps:
      - id: check
        run: echo "release=false" >> "$GITHUB_OUTPUT"
  publish:
    needs: prepare
    if: needs.prepare.outputs.should-release == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Publishing is enabled"
~~~

The example demonstrates data flow only. A real release decision must be derived from a trusted condition and tested before publishing.

## 7. Environments and deployment approvals

GitHub Environments can hold environment-specific secrets and protection rules. They help separate staging and production, require reviewers and restrict deployment branches.

A deployment job can target an environment:

~~~yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
    steps:
      - name: Deploy approved artifact
        run: ./scripts/deploy-production.sh
~~~

Configure the environment's protection rules in repository settings. YAML alone does not create every approval rule. The deployment script should consume a previously built and verified artifact rather than silently rebuilding untrusted source during deployment.

## 8. Concurrency: prevent overlapping work

Concurrency groups can cancel redundant checks or serialize deployments.

~~~yaml
concurrency:
  group: ci-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true
~~~

This is often reasonable for pull-request checks where a newer commit supersedes an older run. It is not automatically suitable for deployments or database migrations. Cancelling a job halfway through a deployment can leave an environment in an unknown state.

For production, choose a group and cancellation policy that match the deployment system's ability to roll back or resume.

## 9. Permissions and untrusted pull requests

The GITHUB_TOKEN should receive only the permissions required by the job. Set a restrictive workflow-level default, then grant extra permission to the specific job that needs it.

Be particularly careful with:
- pull requests from forks;
- workflows triggered by pull_request_target;
- scripts that execute code from a contributor's branch;
- third-party actions;
- secrets passed to reusable workflows;
- write permissions on repositories, packages or deployments.

Do not check out and execute untrusted pull-request code in a privileged context that can access repository secrets or write tokens. A workflow triggered by pull_request_target runs in a context that can have elevated access; treat it as security-sensitive and keep untrusted code out of privileged steps.

Pinning actions to full commit SHAs improves reproducibility and protects against mutable tags, but it creates a maintenance obligation: update the pinned SHA deliberately when security fixes arrive.

## 10. Expressions, contexts and shell injection

Expressions may contain attacker-controlled text. Do not interpolate untrusted values directly into shell scripts.

Risky pattern:

~~~yaml
- run: echo "\${{ github.event.pull_request.title }}"
~~~

Safer pattern: pass the value through an environment variable and quote it in the shell:

~~~yaml
- name: Print pull request title
  env:
    PR_TITLE: \${{ github.event.pull_request.title }}
  run: printf '%s\n' "$PR_TITLE"
~~~

This reduces the risk of treating the value as shell syntax. Still validate data before using it as a filename, command argument, query or deployment input.

## 11. Release workflow design

A release pipeline should separate:
1. source validation;
2. build;
3. tests and static analysis;
4. artifact creation;
5. artifact verification;
6. publication;
7. deployment;
8. post-deployment checks.

Use immutable version identifiers where possible. Record which source commit produced each artifact. Avoid rebuilding from a moving branch after approval, because the resulting output may differ from the artifact that was reviewed.

For packages, follow the registry's trusted publishing or provenance guidance where available. Do not put long-lived registry tokens in repository files or logs.

## 12. Diagnose failed workflows systematically

When a workflow fails:
- identify the first failing step, not merely the last red status;
- read the complete error around the failure;
- check the runner image, runtime and action version;
- distinguish an application test failure from a dependency installation or network failure;
- compare the failing commit with the last successful commit;
- reproduce the command locally where practical;
- preserve relevant logs without exposing secrets.

A retry is useful for transient infrastructure failures. It is not a fix for deterministic test failures.

## 13. Design checklist

- [ ] Every trigger is intentional.
- [ ] Permissions are explicit and minimal.
- [ ] Third-party actions are reviewed and pinned according to project policy.
- [ ] Untrusted pull-request content cannot access privileged secrets.
- [ ] Shell inputs are quoted and validated.
- [ ] Matrix combinations match supported environments.
- [ ] Cache keys reflect relevant inputs.
- [ ] Artifacts have clear names and retention.
- [ ] Deployment uses an approved, traceable artifact.
- [ ] Concurrency cannot interrupt a critical operation unsafely.
- [ ] Failure logs are useful but do not disclose credentials.

## Video and guided practice

<p align="center"><a href="https://www.youtube.com/watch?v=BQrohJ3PT7I"><img src="https://img.youtube.com/vi/BQrohJ3PT7I/hqdefault.jpg" width="72%" alt="GitHub for Beginners: How to use GitHub Actions"></a></p>

- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — a practical introduction to workflow automation. Use this alongside the advanced examples above; it does not cover every security and deployment topic in this chapter.

## Further reading

- [GitHub Actions documentation](https://docs.github.com/actions)
- [Reusing workflows](https://docs.github.com/actions/using-workflows/reusing-workflows)
- [Workflow syntax](https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions)
- [Security hardening for GitHub Actions](https://docs.github.com/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [OpenID Connect](https://docs.github.com/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect)

---
[Back to Automation](README.md) · [Morrow home](../../README.md)
