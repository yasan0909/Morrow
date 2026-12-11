# Troubleshooting: diagnose before changing things

When a tool fails, the fastest way to make the problem worse is to change several things before understanding it. Use a repeatable process: observe, narrow, test one hypothesis and record the result.

This guide is a starting point for Git and GitHub problems. The same method applies to build systems, APIs, editors and deployment workflows.

## 1. A reliable debugging loop

~~~mermaid
flowchart TD
  A[Describe the failure] --> B[Collect exact evidence]
  B --> C[Reproduce safely]
  C --> D[Form one hypothesis]
  D --> E[Test one change]
  E --> F{Did it fix the cause?}
  F -- Yes --> G[Add a regression check]
  F -- No --> D
~~~

A useful bug report separates facts from guesses. “The command returned this exact error” is evidence. “GitHub is broken” is a hypothesis.

## 2. Collect a safe diagnostic snapshot

For a Git problem:

~~~bash
git status
git branch --show-current
git remote -v
git log --oneline --decorate -8
git --version
~~~

These commands show the working-tree state, current branch, remotes, recent history and Git version without changing the repository.

Before sharing output, remove private repository URLs, usernames, local paths and any credential-like values. Never share access tokens, private keys or passwords.

For a GitHub Actions problem, record:
- workflow name;
- run URL and commit;
- failed job and step;
- first meaningful error;
- whether the failure reproduces locally;
- any recent workflow or dependency change.

## 3. Reproduce the smallest failure

Try to reduce the issue to the smallest reliable sequence:
- one command;
- one file;
- one input;
- one environment;
- one failing test.

A minimal reproduction helps distinguish the actual cause from unrelated project complexity. If the problem only happens sometimes, record the conditions and frequency rather than claiming it happens every time.

Do not reproduce a failure against production data or a service you do not own. Use a test environment and synthetic data.

## 4. “Nothing to commit”

Possible causes:
- there are no saved edits;
- edits are in a different folder;
- the file is ignored;
- the file was already staged or committed;
- the editor has not saved the change.

Inspect:

~~~bash
git status
git status --ignored
git check-ignore -v path/to/file
~~~

Confirm that the file is inside the repository and saved. The ignore command identifies the rule that matches a path. Do not remove ignore rules without understanding why they exist.

## 5. “Authentication failed”

For HTTPS, check the credential method configured for your Git host. For SSH, verify that the correct public key is registered and that your SSH agent has the intended key loaded.

First identify the remote type:

~~~bash
git remote -v
~~~

Do not paste access tokens or private keys into an issue, chat or terminal transcript. If a credential may have been exposed, revoke or rotate it rather than trying to hide the disclosure.

See [GitHub authentication](https://docs.github.com/en/authentication) for supported authentication methods.

## 6. “Permission denied” when pushing

Check the remote URL and the account or SSH key being used:

~~~bash
git remote -v
ssh -T git@github.com
~~~

The SSH test is for SSH remotes. If the remote uses HTTPS, check the HTTPS credential helper instead.

Confirm:
- you have write access to the target repository;
- you are pushing to the intended owner and repository;
- the branch rules allow the operation;
- the credential has the required access;
- the branch is not protected against direct pushes.

Do not bypass repository rules simply to make the command succeed. Use the project's pull request process.

## 7. “Rejected: non-fast-forward”

The remote branch has commits that your local branch does not contain. Fetch first, inspect the difference, then integrate the remote changes:

~~~bash
git fetch origin
git log --oneline --left-right HEAD...origin/main
~~~

If the changes are expected, merge or rebase according to the project's workflow. Do not force-push just to silence the rejection.

If the histories have diverged unexpectedly, stop and inspect the branch names and remote URLs before proceeding.

## 8. Merge conflict

Use git status to identify conflicted paths. Edit each file to the intended final result, remove conflict markers, run tests, stage the resolved files and finish the operation.

Do not blindly choose one side for every conflict. One side may contain a necessary change. See [the Git guide](../git/README.md#resolve-a-conflict).

## 9. “Detached HEAD”

You checked out a commit directly rather than a branch. Your work can still be committed, but create a branch before switching away if you want to keep those commits:

~~~bash
git switch -c keep-my-work
~~~

Detached HEAD is not automatically an error. It is common when inspecting a tag or a specific commit. The risk is forgetting to preserve new commits before leaving that state.

## 10. A commit contains the wrong file

If the commit is only local and has not been shared, you may be able to amend it. If it is already shared, coordinate with collaborators and prefer a new corrective commit or git revert.

If it contains a secret, rotate the secret immediately; rewriting history alone is not enough. See [Undoing changes](../git/undoing.md).

## 11. GitHub Actions fails

Start with the exact failed job and step. Common categories:

| Category | Typical clue | What to inspect |
|---|---|---|
| Checkout | Repository or ref cannot be found | Permissions, branch name and checkout inputs |
| Runtime setup | Requested runtime unavailable | Version support and action configuration |
| Dependency install | Lockfile or registry error | Lockfile, package manager and network |
| Tests | Assertion or runtime failure | First test error and local reproduction |
| Permissions | API returns forbidden | GITHUB_TOKEN permissions and event context |
| Artifact upload | No matching files | Build output path and upload pattern |
| External service | Timeout or unavailable endpoint | Service status, timeout and retry policy |

Do not treat every failed run as a code defect. The runner, network, package registry or external service may be responsible.

## 12. Build and dependency failures

When a build starts failing after a dependency update:
1. identify the first changed dependency;
2. inspect the lockfile diff;
3. read the package release notes;
4. reproduce with a clean install;
5. isolate whether the failure is install, compile, test or runtime;
6. update only the relevant dependency or configuration;
7. run the full project checks.

Avoid deleting the lockfile as a first response. It can cause many unrelated dependency versions to change.

## 13. Ask for help well

A useful support request includes:
- the exact command or action;
- complete error text with secrets removed;
- operating system and relevant tool versions;
- the smallest steps that reproduce the problem;
- what you expected;
- what actually happened;
- what you already tried and the result.

Avoid posting private source code, customer data or credentials. If the repository has a security policy, use its private reporting route for vulnerabilities.

## 14. Practice exercise

In a disposable repository:
1. Create a file and commit it.
2. Make a change and inspect status.
3. Create a second branch and edit the same line differently.
4. Merge the branches to produce a conflict.
5. Read the status output.
6. Resolve the file deliberately and run a check.
7. Stage the resolution and finish the merge.

The goal is to learn to gather evidence and understand the state before changing it.

## Official references

- [Git FAQ](https://git-scm.com/docs/gitfaq)
- [Git reference](https://git-scm.com/docs)
- [GitHub troubleshooting Git](https://docs.github.com/en/get-started/using-git/troubleshooting-the-2-gb-push-limit)
- [GitHub Actions troubleshooting](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows)
- [GitHub authentication](https://docs.github.com/en/authentication)

---
[Back to Morrow home](../../README.md)
