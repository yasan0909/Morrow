# Stash and worktrees: manage parallel work

Sometimes you need to pause an unfinished change or work on two branches at once. Git has two different tools for these jobs: stash and worktrees.

## Stash: temporarily set changes aside

A stash saves selected local modifications so you can return to a cleaner working tree.

```bash
git status
git stash push -m "WIP: update search filters"
git status
```

By default, Git stashes tracked changes in the working tree and index. To include untracked files, use `-u`:

```bash
git stash push -u -m "WIP including new files"
```

List saved stashes:

```bash
git stash list
git stash show -p stash@{0}
```

Apply the newest stash but keep it in the list:

```bash
git stash apply
```

Apply and remove it from the list:

```bash
git stash pop
```

If applying a stash causes conflicts, resolve them like other merge conflicts. The stash may remain in the list if the pop could not complete.

## Stash is not a long-term backup

Stashes are local repository data and are easy to forget. Give them meaningful messages, apply them deliberately and commit important work when it is ready. Do not rely on a stash as the only copy of valuable work.

## Worktrees: multiple working directories

A worktree lets one repository have more than one checked-out working directory. This is useful when you want to inspect a release branch while keeping a feature branch open elsewhere.

Create a worktree for an existing branch:

```bash
git worktree add ../project-release release/2.x
```

Create a new branch and worktree together:

```bash
git worktree add -b fix/login-timeout ../project-login-fix main
```

List worktrees:

```bash
git worktree list
```

After you are finished, remove the extra working directory:

```bash
git worktree remove ../project-release
```

Remove a worktree only after checking that it has no work you still need. Git may refuse to remove a worktree with changes.

## Which should you use?

| Need | Better starting point |
|---|---|
| Pause a small local change briefly | Stash |
| Keep two branches checked out in separate folders | Worktree |
| Preserve finished work in project history | Commit |
| Share work with another contributor | Push a branch |

## References

- [Git stash](https://git-scm.com/docs/git-stash)
- [Git worktree](https://git-scm.com/docs/git-worktree)
