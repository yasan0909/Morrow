# Remotes and syncing work

A remote is a named reference to another Git repository. It is commonly hosted on GitHub, but Git itself does not require GitHub.

## Check before you connect

```bash
git remote -v
git branch --show-current
git status
```

These commands help you confirm which remote is configured, which branch is active and whether you have local changes.

## Add or rename a remote

```bash
git remote add origin https://github.com/OWNER/REPOSITORY.git
git remote rename origin upstream
git remote set-url origin https://github.com/OWNER/REPOSITORY.git
```

Use the command that matches your situation. Do not add a second remote named `origin` if one already exists.

## Fetch before you integrate

```bash
git fetch origin
git branch -r
git log --oneline --decorate --graph --all
```

Fetch downloads objects and updates remote-tracking references such as `origin/main`. It does not merge those changes into your current branch.

## Publish a branch

```bash
git switch -c docs/improve-readme
# make and commit your changes
git push -u origin docs/improve-readme
```

The `-u` option sets the upstream tracking relationship. Later, plain `git push` and `git pull` can use that upstream by default.

## Pull is fetch plus integration

`git pull` fetches and then integrates changes into the current branch. Depending on configuration and options, integration may use merge or rebase.

For a more deliberate workflow:

```bash
git fetch origin
git log --oneline HEAD..origin/main
git merge origin/main
```

This lets you inspect incoming commits before merging. Replace `main` if the remote's default branch has another name.

## Push rejected: remote contains work

A non-fast-forward rejection usually means the remote branch has commits your local branch does not contain. Do not immediately force-push.

1. Check `git status` and the current branch.
2. Fetch the remote.
3. Inspect the incoming commits and differences.
4. Integrate the remote changes using your team's merge or rebase policy.
5. Resolve conflicts and run tests.
6. Push again.

Force-pushing can overwrite other people's published work. If rewriting a branch is genuinely required, coordinate first and prefer `--force-with-lease` over plain `--force`; it checks that the remote reference has not changed unexpectedly. It is still a potentially destructive operation.

## Forks and upstream

When contributing through a fork, a common setup uses:
- `origin`: your fork;
- `upstream`: the original project.

```bash
git remote add upstream https://github.com/ORIGINAL-OWNER/PROJECT.git
git fetch upstream
git switch main
git merge upstream/main
git push origin main
```

Only push to your fork if that is the intended destination. Some projects prefer rebasing a local branch instead of merging; follow their contribution instructions.

## Official references

- [Git: Working with Remotes](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes)
- [Git push documentation](https://git-scm.com/docs/git-push)
- [Git fetch documentation](https://git-scm.com/docs/git-fetch)
