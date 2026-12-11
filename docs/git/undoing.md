# Undoing changes without losing work

Git has several ways to undo work. The right command depends on where the change lives and whether other people already have it. Before running any command that discards edits or rewrites history, inspect the repository and make a backup if the work matters.

This guide is intentionally cautious: if you do not know which state you are in, do not guess at a reset command.

## 1. First, inspect without changing anything

~~~bash
git status
git diff
git diff --cached
git log --oneline -5
~~~

These commands show the working-tree state, staged changes and recent history without changing your files.

Ask four questions:
1. Is the change only in the working tree?
2. Has it been staged?
3. Has it already been committed?
4. Has the commit been pushed or shared with someone else?

The answers determine which recovery path is appropriate.

## 2. Unstage a change but keep the edit

If a file is staged but should not be in the next commit:

~~~bash
git restore --staged path/to/file
~~~

This removes the file from the index. It does not discard the working-tree edits. Check the result:

~~~bash
git status
git diff
~~~

If you only wanted to remove one path from the next commit, this is usually the right starting point.

## 3. Discard unstaged edits

~~~bash
git restore path/to/file
~~~

This replaces the working-tree file with the version in the index. It can permanently discard local edits. Inspect the diff first. If you are unsure, copy the file somewhere safe before continuing.

If the file has both staged and unstaged changes, restoring the working-tree version uses the staged version as its source. Understand that distinction before running the command.

## 4. Remove a newly created untracked file

An untracked file has not been added to Git history. Git cannot restore its contents from a commit because no committed copy exists.

If you need to keep it, move or copy it outside the repository. Do not use a broad clean command to remove untracked files until you have reviewed exactly what it would delete.

Preview untracked cleanup:

~~~bash
git clean -n
~~~

The preview is not a backup. If the listed files matter, preserve them first. The force form of clean deletes files and should be used only after careful inspection.

## 5. Correct the most recent commit

If the last commit has not been shared and you simply forgot a file or need to adjust its message, git commit --amend may be appropriate:

~~~bash
git add path/to/forgotten-file
git commit --amend
~~~

Amending creates a new commit ID. Avoid amending commits that collaborators may already have based work on. Do not use this as a casual way to rewrite a shared branch.

If the commit is already public, coordinate and usually add a corrective commit or use revert instead.

## 6. Reverse a published commit with revert

~~~bash
git revert <commit-id>
~~~

Revert creates a new commit that applies the inverse of an earlier commit. It is usually the safer choice for shared history because it does not move the branch backward.

After the revert, inspect the new commit and run the relevant tests. Reverting a change may itself conflict with later work or fail to restore behavior if other commits depend on it.

If the commit is a merge commit, reverting it requires choosing a mainline parent with the -m option. That choice affects which side is treated as the mainline; inspect the graph and official documentation before attempting it.

## 7. Understand reset before using it

git reset moves the current branch reference and can also change the index and working tree depending on the mode.

| Mode | Main effect | Working tree |
|---|---|---|
| --soft | Moves HEAD | Keeps index and files |
| --mixed (default) | Moves HEAD and resets the index | Keeps working-tree files |
| --hard | Moves HEAD and resets index and working tree | Can discard tracked changes |

A reset changes where the current branch points. It is not the same as revert, which creates a new commit.

Do not use --hard unless you understand exactly which commits and edits will be discarded and have confirmed they are recoverable. This guide deliberately does not prescribe a reset command for an unknown repository state.

## 8. Recover a previous position with reflog

Git's reflog records recent movements of local references. It can help locate a commit after an accidental reset or branch movement:

~~~bash
git reflog
~~~

If you identify the commit you need, first preserve it by creating a branch at that commit:

~~~bash
git branch rescue-work <commit-id>
~~~

This creates a name for the commit; it does not automatically restore files into your current branch. Inspect the result before deciding what to do next.

Reflog entries are local and expire. They are not a permanent backup and may not help if the repository itself is lost.

## 9. Stop an operation that is in progress

Git provides operation-specific abort commands. Use them only when the corresponding operation is active:

| Operation | Abort command |
|---|---|
| Merge | git merge --abort |
| Rebase | git rebase --abort |
| Cherry-pick | git cherry-pick --abort |
| Revert sequence | git revert --abort |

Before aborting, read git status and any instructions Git printed. If the operation is not active, the command may fail or be irrelevant. An abort attempts to return to the pre-operation state; it is not a universal undo button.

## 10. If a secret was committed

1. Revoke or rotate the exposed credential immediately.
2. Check logs, artifacts and services that may have received it.
3. Follow the repository or organization's incident procedure.
4. Only then consider history cleanup, coordinated with collaborators.

History rewriting is not a substitute for rotating a leaked secret. Assume an exposed credential may have been copied even if the commit is later removed from the visible branch.

## 11. Decision guide

| What happened? | Safer starting point |
|---|---|
| Staged a file by mistake | git restore --staged path |
| Changed a tracked file but did not stage it | Inspect, back up if needed, then git restore path |
| Created an untracked file | Preserve it manually; Git has no committed copy |
| Committed locally but not shared | Consider amend or carefully planned reset |
| Published a commit that should be reversed | Usually git revert |
| Accidentally moved a local branch | Inspect reflog and preserve the needed commit |
| Started a merge or rebase that should stop | Use the matching abort command |
| Committed a secret | Rotate it first; then follow incident response |

## 12. Recovery example: a commit is missing from the branch

Suppose a local reset moved the branch away from a commit you still need. Do not immediately reset again.

1. Run git reflog and identify the earlier commit.
2. Inspect it with git show.
3. Preserve it with a new branch name.
4. Compare that branch with your current branch.
5. Decide whether to cherry-pick, merge or restore selected files.
6. Run tests before publishing anything.

This process makes the old commit reachable again before you decide how to integrate it.

## 13. Practice lab

Use a disposable repository:

1. Create a file and commit it.
2. Make an unstaged edit and inspect it.
3. Stage the edit, then unstage it.
4. Stage it again and commit it.
5. Create a second commit.
6. Use revert on the second commit.
7. Inspect the history and explain why revert created another commit instead of deleting the old one.

Do not practice reset --hard on an important repository. If you want to understand reset modes, use a throwaway repository with no valuable files and read the official reference first.

## Sources

- [Git reset](https://git-scm.com/docs/git-reset)
- [Git restore](https://git-scm.com/docs/git-restore)
- [Git revert](https://git-scm.com/docs/git-revert)
- [Git reflog](https://git-scm.com/docs/git-reflog)
- [Git clean](https://git-scm.com/docs/git-clean)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
