# Git troubleshooting

When Git behaves unexpectedly, start with the state of the repository. Avoid copying a destructive command from a search result before you know what it will change.

## First checks

```bash
git status
git branch --show-current
git remote -v
git log --oneline --decorate -8
```

These show your working-tree state, current branch, remotes and recent history.

## “Nothing to commit”

Git may have no changes, changes may be ignored, or edits may not be saved.

- Run `git status --ignored` to inspect ignored paths.
- Check whether the file is inside the repository.
- Confirm the editor saved the file.
- Use `git check-ignore -v <path>` to see which ignore rule applies.

## “Authentication failed”

For HTTPS, check the credential method configured for your Git host. For SSH, verify that the correct public key is registered and that your SSH agent has the intended key loaded. Do not paste access tokens or private keys into an issue, chat or terminal transcript.

## “Permission denied” when pushing

Check the remote URL and the account or SSH key being used:

```bash
git remote -v
ssh -T git@github.com
```

The SSH test is for SSH remotes. If the remote uses HTTPS, check the HTTPS credential helper instead. Confirm that you have write access to the target repository and that branch rules allow the push.

## “Rejected: non-fast-forward”

The remote branch has commits that your local branch does not contain. Fetch first, inspect the difference, then integrate the remote changes:

```bash
git fetch origin
git log --oneline --left-right HEAD...origin/main
```

If the changes are expected, merge or rebase according to the project's workflow. Do not force-push just to silence the rejection.

## Merge conflict

Use `git status` to identify conflicted paths. Edit each file to the intended final result, remove conflict markers, run tests, stage the resolved files and finish the operation. See [the Git guide](../git/README.md#resolve-a-conflict).

## “Detached HEAD”

You checked out a commit directly rather than a branch. Your work can still be committed, but create a branch before switching away if you want to keep those commits:

```bash
git switch -c keep-my-work
```

## A commit contains the wrong file

If the commit is only local and has not been shared, you may be able to amend it. If it is already shared, coordinate with collaborators and prefer a new corrective commit or `git revert`. If it contains a secret, rotate the secret immediately; rewriting history alone is not enough.

## Ask for help well

Include the exact command, complete error text with secrets removed, operating system, Git version (`git --version`), and the smallest steps that reproduce the problem. Never include credentials or private repository data without authorization.

## Official references

- [Git FAQ](https://git-scm.com/docs/gitfaq)
- [Git reference](https://git-scm.com/docs)
- [GitHub troubleshooting Git](https://docs.github.com/en/get-started/using-git/troubleshooting-the-2-gb-push-limit)
