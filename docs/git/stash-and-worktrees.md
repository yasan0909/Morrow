# Stash and worktrees: manage interrupted and parallel work

Git provides two different tools for situations that can look similar at first: stash temporarily stores local changes, while worktrees let one repository have multiple checked-out working directories. Understanding the difference prevents lost work and unnecessary copying.

## 1. Decide what problem you are solving

| Situation | Better starting point |
|---|---|
| A quick interruption before you can commit | Stash |
| You need to inspect another branch while keeping current work open | Worktree |
| The work is complete and should become part of history | Commit |
| Another contributor needs your work | Push a branch |
| You need a durable backup | A separate backup or remote, not only a stash |

A stash is local and temporary. A worktree is another working directory connected to the same repository database. Neither is a replacement for a commit or backup.

## 2. Stash: temporarily set changes aside

Start by checking what would be saved:

~~~bash
git status
git diff
git diff --cached
~~~

Save tracked modifications with a descriptive message:

~~~bash
git stash push -m "WIP: update search filters"
git status
~~~

The working tree should return to a clean state for the paths included in the stash. By default, ordinary stash behavior saves tracked modifications in the working tree and index. Untracked files are not included unless requested.

Include untracked files when appropriate:

~~~bash
git stash push -u -m "WIP including new files"
~~~

The -u option includes untracked files. It does not mean every ignored file is included. Use the all option only when you understand that ignored build output and local files may be captured too.

## 3. Inspect and restore stashes

List saved stashes:

~~~bash
git stash list
~~~

Inspect the newest stash summary and patch:

~~~bash
git stash show stash@{0}
git stash show -p stash@{0}
~~~

Apply a stash but keep it in the list:

~~~bash
git stash apply stash@{0}
~~~

Apply the newest stash and remove it from the list if application succeeds:

~~~bash
git stash pop
~~~

Prefer apply when you are uncertain. It leaves the stash available until you decide it is safe to remove. A stash can conflict with newer work; resolve it like a merge conflict and test the result.

Delete one stash only after confirming you no longer need it:

~~~bash
git stash drop stash@{0}
~~~

Clear all stashes only if you have deliberately reviewed them:

~~~bash
git stash clear
~~~

This is destructive. Do not use it as routine cleanup.

## 4. Stash edge cases and common surprises

- A stash is stored in the local repository, not automatically on GitHub.
- A stash may include staged and unstaged tracked changes, but their original distinction can matter when restoring.
- New untracked files require the untracked option.
- Ignored files are normally excluded.
- Applying a stash can conflict with changes made since it was created.
- A stash is not a permanent archive; local repository cleanup and expiry behavior can make old entries unavailable.
- A stash does not create a named branch that teammates can review.

If the work is valuable, create a branch and commit it instead of leaving it in a stash for weeks.

## 5. Worktrees: multiple working directories for one repository

A worktree lets one repository have more than one checked-out working directory. It is useful when you want to inspect a release branch, reproduce a bug or review a pull request without repeatedly switching the main folder.

Create a worktree for an existing branch:

~~~bash
git worktree add ../project-release release/2.x
~~~

Create a new branch and worktree together:

~~~bash
git worktree add -b fix/login-timeout ../project-login-fix main
~~~

List worktrees:

~~~bash
git worktree list
~~~

The directories share the repository's underlying object database and most references, but each worktree has its own checked-out files and index. A branch generally cannot be checked out in two worktrees at the same time; Git prevents accidental concurrent use of the same branch.

## 6. Keep worktrees organized

Use clear folder names so you know which directory belongs to which task:

~~~text
projects/
  app/                 # main worktree
  app-release/         # release branch
  app-login-fix/       # separate fix branch
~~~

Before removing a worktree, inspect it:

~~~bash
git -C ../project-release status
git worktree list
~~~

Then remove it if the work is no longer needed:

~~~bash
git worktree remove ../project-release
~~~

Do not delete the folder manually while Git still considers it a worktree. If a folder was removed outside Git, use the prune command only after checking that the worktree is truly gone:

~~~bash
git worktree prune
~~~

Git may refuse to remove a worktree with changes. That is a safety feature, not an obstacle to bypass.

## 7. Stash versus worktree: a practical example

Imagine you are implementing a feature when a production bug report arrives.

**Stash workflow:** save your unfinished changes, switch to a fix branch in the same folder, make the correction, then restore the stash. This is straightforward for short interruptions.

**Worktree workflow:** keep the feature branch open in one folder and create a second worktree for the urgent fix. This avoids switching the first folder and is useful when you need to compare or test both branches.

Neither approach changes the need to commit and test the final work.

## 8. Troubleshooting

| Problem | Likely explanation | What to check |
|---|---|---|
| Stash did not include a new file | Untracked paths are excluded by default | Check status and whether -u was used |
| Applying stash creates conflicts | The target files changed since the stash | Resolve each file and test |
| Stash appears missing | Different clone or repository | Confirm current repository and stash list |
| Worktree add refuses a branch | Branch is already checked out elsewhere | Inspect git worktree list |
| Worktree removal is refused | It contains changes or untracked files | Inspect status inside that worktree |
| Removed directory still appears | Git metadata has not been pruned | Confirm it is gone, then run prune |

## Practice lab

In a disposable repository:

1. Create a file and make a tracked edit.
2. Create a second untracked file.
3. Save a stash without the untracked option.
4. Inspect the working tree and stash list.
5. Apply the stash and confirm the tracked edit returns.
6. Save another stash with the untracked option.
7. Create a second worktree on a new branch.
8. Make a separate change in that worktree and inspect both statuses.

The goal is to explain which files are in each working directory and which changes are stored in the stash.

## Visual and video learning

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — useful background before learning advanced Git workflows.
- [Git worktree documentation](https://git-scm.com/docs/git-worktree) — official reference with all options.
- [Git stash documentation](https://git-scm.com/docs/git-stash) — exact behavior for save, apply, pop and cleanup.

## Sources

- [Pro Git: Stashing and Cleaning](https://git-scm.com/book/en/v2/Git-Tools-Stashing-and-Cleaning)
- [Git: git-stash](https://git-scm.com/docs/git-stash)
- [Git: git-worktree](https://git-scm.com/docs/git-worktree)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
