# Undoing changes without losing work

Git has several ways to undo work. The right command depends on where the change lives and whether other people already have it.

## First, inspect

```bash
git status
git diff
git diff --cached
git log --oneline -5
```

If the work matters, make a backup before using a command that discards or rewrites it.

## Unstage a change

If a file is staged but should not be in the next commit:

```bash
git restore --staged path/to/file
```

This removes the file from the index. It does not discard the working-tree edits.

## Discard unstaged edits

```bash
git restore path/to/file
```

This replaces the working-tree file with the version in the index. It can permanently discard local edits. Inspect the diff first.

## Correct the most recent commit

If the last commit has not been shared and you simply forgot a file or need to adjust its message, `git commit --amend` may be appropriate. Amending creates a new commit ID. Avoid amending commits that collaborators may already have based work on.

## Reverse a published commit

```bash
git revert <commit-id>
```

Revert creates a new commit that applies the inverse of an earlier commit. It is usually the safer choice for shared history because it does not move the branch backward.

## Reset is different

`git reset` moves the current branch reference and can also change the index and working tree depending on the mode. It is powerful, but easy to misuse. Do not use `--hard` unless you understand exactly which commits and edits will be discarded and have confirmed they are recoverable.

## If a secret was committed

1. Revoke or rotate the exposed credential immediately.
2. Check logs, artifacts and services that may have received it.
3. Follow the repository or organization's incident procedure.
4. Only then consider history cleanup, coordinated with collaborators.

History rewriting is not a substitute for rotating a leaked secret.

## Decision guide

- Want to unstage but keep edits? Use `git restore --staged`.
- Want to discard local edits? Inspect, then use `git restore`.
- Want to reverse a commit already shared? Usually use `git revert`.
- Want to rewrite unpublished local history? Learn amend or reset and make a backup first.

Reference: [Git reset](https://git-scm.com/docs/git-reset), [Git restore](https://git-scm.com/docs/git-restore), [Git revert](https://git-scm.com/docs/git-revert).
