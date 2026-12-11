# Undoing changes without losing work

Git has several ways to undo work. The right command depends on where the change lives and whether other people already have it. Before running any command that discards edits or rewrites history, inspect the repository and make a backup if the work matters.

## First, inspect

```bash
git status
git diff
git diff --cached
git log --oneline -5
```

These commands do not change your files. They show the working-tree state, staged changes and recent history.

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

This replaces the working-tree file with the version in the index. It can permanently discard local edits. Inspect the diff first. If you are unsure, copy the file somewhere safe before continuing.

## Correct the most recent commit

If the last commit has not been shared and you simply forgot a file or need to adjust its message, `git commit --amend` may be appropriate:

```bash
git add path/to/forgotten-file
git commit --amend
```

Amending creates a new commit ID. Avoid amending commits that collaborators may already have based work on. Do not use this as a casual way to rewrite a shared branch.

## Reverse a published commit

```bash
git revert <commit-id>
```

Revert creates a new commit that applies the inverse of an earlier commit. It is usually the safer choice for shared history because it does not move the branch backward.

If the commit is a merge commit, reverting it requires choosing a mainline parent with `-m`. That choice affects which side is treated as the mainline; check the history and Git documentation before attempting it.

## Reset is different

`git reset` moves the current branch reference and can also change the index and working tree depending on the mode.

| Mode | Main effect |
|---|---|
| `--soft` | Moves HEAD; keeps index and working tree |
| `--mixed` (default) | Moves HEAD and resets the index; keeps working-tree files |
| `--hard` | Moves HEAD and resets index and working tree; can discard tracked changes |

Do not use `--hard` unless you understand exactly which commits and edits will be discarded and have confirmed they are recoverable. This guide deliberately does not recommend a reset command for an unknown repository state.

## Recovering a previous position

Git's reflog records recent movements of local references. It can help locate a commit after an accidental reset or branch movement:

```bash
git reflog
```

If you identify the commit you need, first preserve it by creating a branch at that commit:

```bash
git branch rescue-work <commit-id>
```

This creates a name for the commit; it does not automatically restore files into your current branch. Inspect the result before deciding what to do next. Reflog entries are local and expire, so they are not a permanent backup.

## If a secret was committed

1. Revoke or rotate the exposed credential immediately.
2. Check logs, artifacts and services that may have received it.
3. Follow the repository or organization's incident procedure.
4. Only then consider history cleanup, coordinated with collaborators.

History rewriting is not a substitute for rotating a leaked secret.

## Decision guide

- Want to unstage but keep edits? Use `git restore --staged`.
- Want to discard local edits? Inspect, back up if needed, then use `git restore`.
- Want to reverse a commit already shared? Usually use `git revert`.
- Want to rewrite unpublished local history? Learn amend or reset and make a backup first.
- Accidentally moved a local branch? Inspect `git reflog` and preserve the needed commit before recovery.

## References

- [Git reset](https://git-scm.com/docs/git-reset)
- [Git restore](https://git-scm.com/docs/git-restore)
- [Git revert](https://git-scm.com/docs/git-revert)
- [Git reflog](https://git-scm.com/docs/git-reflog)
