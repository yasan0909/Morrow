# Git, from the first snapshot onward

Git is a version control system. It records project history as commits, lets you work on separate lines of development, and helps combine changes. Git runs locally; a hosting service such as GitHub is optional.

## The mental model

A typical Git project has four places to understand:

1. **Working tree** — the files you are currently editing.
2. **Staging area (index)** — the exact changes selected for the next commit.
3. **Local repository** — committed history stored on your machine.
4. **Remote repository** — another copy of the repository, often hosted on GitHub.

The usual flow is:

```mermaid
flowchart LR
  W[Working tree] -->|git add| S[Staging area]
  S -->|git commit| L[Local history]
  L -->|git push| R[Remote repository]
  R -->|git fetch| L
```

A commit records a snapshot of the staged project state plus metadata and a link to its parent history. Git does not simply save a full duplicate of every file for every commit.

## Start a repository

```bash
mkdir hello-git
cd hello-git
git init
git status
```

Create a file, then inspect and commit it:

```bash
echo "# Hello Git" > README.md
git status
git add README.md
git diff --cached
git commit -m "Add project README"
```

- `git status` tells you what Git sees.
- `git add` stages the current contents of a path.
- `git diff` shows unstaged changes; `git diff --cached` shows staged changes.
- `git commit` records the staged snapshot.

A useful habit: inspect the staged diff before committing. A commit should represent one understandable change.

## Daily commands

| Command | What it does |
|---|---|
| `git status` | Summarizes the working tree and index |
| `git diff` | Shows unstaged edits |
| `git diff --cached` | Shows staged edits |
| `git add <path>` | Stages a file or directory |
| `git restore <path>` | Discards unstaged edits to a path |
| `git restore --staged <path>` | Removes a path from the index |
| `git commit -m "message"` | Creates a commit |
| `git log --oneline --graph --decorate` | Displays compact history |
| `git show <commit>` | Inspects a commit |
| `git branch` | Lists local branches |
| `git switch -c <name>` | Creates and switches to a branch |

**Caution:** `git restore <path>` discards uncommitted edits to that path. Check `git status` and the diff first.

## Ignore generated and local files

A `.gitignore` file tells Git which untracked paths to ignore. It does not stop tracking a file that is already committed.

Example:

```gitignore
# Dependencies and build output
node_modules/
dist/
build/

# Local environment and secrets
.env
.env.*
!.env.example

# Editor and operating-system noise
.DS_Store
.vscode/
```

Do not commit credentials. If a secret was committed, deleting the line in a later commit does not erase it from history; rotate the credential first and follow the [security guide](../security/README.md).

## Branches

A branch is a movable name pointing to a commit. Branches make it possible to isolate work without copying the whole project.

```bash
git switch -c docs/improve-install-guide
# edit files
git add README.md
git commit -m "Improve installation guide"
git switch main
git merge docs/improve-install-guide
```

Use names that describe the work, such as `fix/login-timeout`, `docs/api-setup` or `feat/export-csv`. The exact naming convention is a team choice; consistency matters more than a universal format.

For a deeper comparison of merge and rebase, see [branching strategies](branching-strategies.md).

## Remotes

A remote is a named reference to another repository.

```bash
git remote -v
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
git fetch origin
git pull
```

- `fetch` downloads remote objects and refs without integrating them into your current branch.
- `pull` fetches and then integrates changes according to your configuration (commonly by merge, or by rebase when configured).
- `push` publishes local commits to a remote.

Before adding a remote, check `git remote -v` so you do not accidentally add a duplicate or push to the wrong destination. Continue with [remotes and syncing](remotes-and-sync.md).

## Commits and history

Use `git status` and `git diff --cached` before committing. Write messages that explain the change, then use `git log` and `git show` to inspect history.

The detailed guide covers commit structure, comparing revisions, file history and finding regressions with bisect: [Commits and history](commits-and-history.md).

## Merge and rebase

Both can integrate work, but they describe history differently.

- **Merge** joins histories and can preserve the fact that work happened on separate branches.
- **Rebase** replays commits onto a new base, creating new commit IDs.

Use merge when preserving the branch topology is important or when working on shared history. Rebase can make a private feature branch easier to review, but avoid rewriting commits that other people may already depend on.

## Resolve a conflict

A conflict means Git cannot safely decide how two changes should fit together.

1. Run `git status` to see affected paths.
2. Open each conflicted file and inspect the conflict markers.
3. Decide what the final content should be; do not blindly keep one side.
4. Remove the markers and test the result.
5. Stage the resolved paths with `git add`.
6. Complete the merge or rebase using the instruction Git printed.

If the result is unclear, stop and ask the contributor who owns the change. A conflict is a review task, not just a syntax problem.

## Undo carefully

| Situation | Safer starting point |
|---|---|
| Unstage a file | `git restore --staged <path>` |
| Discard unstaged edits | `git restore <path>` (destructive) |
| Create a new commit that reverses an earlier commit | `git revert <commit>` |
| Move the current branch pointer | Learn `git reset` first; it can discard work |

For shared branches, prefer `git revert` over rewriting published history. Before any destructive command, make a backup or confirm the work is recoverable. See [Undoing changes](undoing.md).

## Tags and releases

Use tags to mark important commits and releases. An annotated tag is generally a better fit for a published release. Read [Tags, versions and releases](tags-and-releases.md).

## Pause work or use multiple folders

Use [stash and worktrees](stash-and-worktrees.md) when you need to pause local edits or keep more than one branch checked out. Use [submodules](submodules.md) only when a nested repository is genuinely the right dependency model.

## Learn more

- [Pro Git](https://git-scm.com/book/en/v2)
- [Git reference](https://git-scm.com/docs)
- [GitHub: About Git](https://docs.github.com/en/get-started/using-git/about-git)
- Next: [GitHub in practice](../github/README.md)
