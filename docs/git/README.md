# Git: understand the system, then use it with confidence

Git is a distributed version-control system. It records how a project changes, lets you experiment on separate lines of work, and provides tools to compare, combine and recover versions. Git works on your own machine; GitHub is one place to host and collaborate on a Git repository.

This is the entry point to Morrow's Git reference. It explains the model behind everyday commands, then links to focused guides for branching, history, remotes, recovery and releases.

<p align="center">
  <img src="../../assets/git-workflow.svg" alt="Git workflow: working tree, staging area, local repository and remote repository" width="100%">
</p>

## 1. The mental model: four places where work can exist

| Area | What it contains | What changes it |
|---|---|---|
| Working tree | Files currently checked out on disk, including edits | Your editor, build tools and checkout operations |
| Staging area (index) | The exact content selected for the next commit | git add and git restore --staged |
| Local repository | Commits and objects stored in this clone | git commit, fetch, merge and rebase |
| Remote repository | Another repository, often hosted on GitHub | git push and changes made by collaborators |

The normal path for a new change is:

1. Edit a file in the working tree.
2. Inspect what changed with git diff.
3. Select the intended parts with git add.
4. Inspect the staged snapshot with git diff --cached.
5. Record it with git commit.
6. Publish commits with git push when you are ready to share.

**Important distinction:** git add does not upload a file. It copies the current content of a path into the staging area. git commit records the staged snapshot locally. git push sends commits to a remote.

## 2. Install and configure Git

Install Git using the instructions for your operating system from the [official Git site](https://git-scm.com/downloads). Confirm that it is available:

~~~bash
git --version
~~~

Set the name and email that should appear in commit metadata:

~~~bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
~~~

These values label commits; they are not a GitHub login and do not authenticate pushes. If you use multiple identities, configure them per repository instead of using one global identity everywhere.

Inspect the active configuration:

~~~bash
git config --list --show-origin
git config user.name
git config user.email
~~~

Avoid sharing full configuration output publicly if it contains private paths, internal hostnames or other information you do not want to disclose.

## 3. Create a repository from a folder

~~~bash
mkdir hello-git
cd hello-git
git init
git status
~~~

Git creates its internal repository metadata and starts tracking the directory. It does not automatically add every file to history.

Create a file, inspect it, stage it and commit:

~~~bash
echo "# Hello Git" > README.md
git status
git add README.md
git diff --cached
git commit -m "Add project README"
git status
~~~

A successful first commit should leave the working tree clean. If Git asks you to configure an identity, set the name and email first, then retry.

A useful first commit often contains the minimum project structure: a README, license where appropriate, ignore rules and initial source files. Do not commit generated output, local caches, passwords, API keys or personal configuration.

A starter .gitignore might look like this:

~~~gitignore
node_modules/
dist/
build/
coverage/
.env
.env.*
!.env.example
.DS_Store
Thumbs.db
.vscode/
.idea/
~~~

Adapt it to the actual language and tools. A .gitignore rule normally affects untracked files; it does not automatically untrack a file already committed. If a secret has entered history, rotate or revoke it first. Removing it from the latest version is not enough. See [Security](../security/README.md).

## 4. Read status before running commands

git status is the safest first command when you are unsure what state a repository is in.

~~~bash
git status --short
git status
~~~

Common states include:

- **Untracked:** Git sees a file but it is not staged.
- **Modified:** a tracked file differs from the index or last commit.
- **Staged:** a change is selected for the next commit.
- **Deleted:** a tracked file has been removed from the working tree.
- **Unmerged:** a merge or rebase needs conflict resolution.

The short form uses two columns. The first describes the index; the second describes the working tree. For example, a space followed by M means an unstaged modification, while M followed by a space means a staged modification. Two question marks indicate an untracked file.

## 5. The commands you will use most

| Command | Purpose | Important detail |
|---|---|---|
| git status | Summarize repository state | Run before and after risky operations |
| git diff | Show unstaged changes | Working tree compared with index |
| git diff --cached | Show staged changes | Content the next commit will record |
| git add path | Stage a path | Stages its content at that moment |
| git restore --staged path | Unstage a path | Keeps the working-tree edit |
| git restore path | Restore a path from the index | Can discard unstaged edits |
| git commit -m "message" | Record staged changes | Creates a local commit |
| git log --oneline --graph --decorate | Inspect history | Add --all to see all local refs |
| git show commit | Inspect a commit | Shows metadata and patch |
| git switch branch | Switch branches | Modern branch-switching command |
| git switch -c name | Create and switch to a branch | Starts at the current commit |

### A safe daily routine

~~~bash
git status
git switch -c docs/improve-install-guide
# Edit the relevant files.
git diff
git add README.md docs/installation.md
git diff --cached
git commit -m "Improve installation instructions"
git status
~~~

The example assumes you are starting from the correct base branch and that the paths exist. If the branch already exists, do not create it again. If the staged diff contains unrelated work, separate it before committing.

## 6. Branches: separate work without copying the project

A branch is a movable reference to a commit. Creating a branch is usually cheap; it does not duplicate the whole project directory.

~~~bash
git switch -c feat/export-csv
# Make a focused change and commit it.
git add src/export.js
git commit -m "Add CSV export"
git switch main
git merge feat/export-csv
~~~

Use names that describe the task, such as fix/login-timeout, docs/api-setup or feat/export-csv. The exact convention is a team choice; consistency matters more than a universal format.

For a deeper comparison of merge and rebase, see [Branching strategies](branching-strategies.md).

## 7. Remotes: connect local history to another repository

A remote is a named reference to another repository. Check what is configured before adding or changing one:

~~~bash
git remote -v
git branch --show-current
~~~

A common setup is:

~~~bash
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
~~~

Replace the example owner and repository with the real destination. The first push may require authentication and write permission. The -u option records the upstream relationship so later pushes can usually use git push.

- git fetch origin downloads remote objects and updates remote-tracking references.
- git pull fetches and then integrates changes into the current branch.
- git push publishes local commits to the configured remote.

Do not force-push just because a push was rejected. Inspect remote changes and integrate them first. Continue with [Remotes and syncing](remotes-and-sync.md).

## 8. Understand fetch, pull and push

| Command | Downloads remote data? | Changes current branch? | Publishes local commits? |
|---|---:|---:|---:|
| fetch | Yes | No, not by itself | No |
| pull | Yes | Usually yes, by merge or rebase | No |
| push | No | No | Yes |

A review-before-integrating sequence:

~~~bash
git fetch origin
git log --oneline HEAD..origin/main
git diff HEAD..origin/main
~~~

If incoming work is expected, integrate it according to the project's policy. Replace main with the actual remote branch. These commands inspect incoming commits and changes; they do not merge them.

## 9. Merge, rebase and conflicts

**Merge** joins histories and can preserve the fact that work happened on separate branches. **Rebase** replays commits onto a new base and creates new commit IDs. Neither is universally superior.

A safe collaboration rule: do not rewrite commits other people may already depend on. Rebase is often useful for a private feature branch; merge is often appropriate when preserving the branch join matters.

A conflict means Git cannot safely decide how two changes should fit together:

1. Run git status and identify conflicted files.
2. Open each file and inspect the conflicting sections.
3. Compare both sides with the surrounding code and task requirements.
4. Edit the file into the intended final state and remove conflict markers.
5. Run relevant tests or checks.
6. Stage the resolved file with git add path.
7. Continue the merge or rebase using the command Git requested.

Never resolve a conflict by blindly choosing one side across every file. One side may contain an important fix. See [Branching strategies](branching-strategies.md).

## 10. Undoing: choose by the location of the change

| Goal | Starting point |
|---|---|
| Keep edits but unstage them | git restore --staged path |
| Discard unstaged edits | Inspect first, then git restore path |
| Reverse a published commit | Usually git revert commit |
| Correct an unpublished last commit | Consider git commit --amend |
| Move a local branch pointer | Understand git reset and make a backup first |

Commands that discard data or rewrite history are not interchangeable. Read [Undoing changes](undoing.md) before using reset, amend or destructive restore operations.

## 11. Tags and releases

A tag gives a name to a specific commit. Teams commonly use tags to mark versions such as v1.4.0. An annotated tag includes metadata and a message and is generally appropriate for published releases.

~~~bash
git tag -a v1.0.0 -m "Release 1.0.0"
git show v1.0.0
git push origin v1.0.0
~~~

A Git tag is part of Git history. A GitHub Release is a hosting-platform feature associated with a tag and can include release notes and assets. Learn more in [Tags and releases](tags-and-releases.md).

## 12. Troubleshooting: start with evidence

When something goes wrong, avoid changing several settings at once. Collect a small, safe snapshot:

~~~bash
git status
git branch --show-current
git remote -v
git log --oneline --decorate -8
git --version
~~~

Then identify the first meaningful error. Check whether it concerns the working tree, authentication, permissions, remote history, a conflict or tool configuration. Do not paste credentials, tokens or private keys into logs or public issues.

The [Troubleshooting guide](../troubleshooting/README.md) contains a symptom-based diagnosis process and common recovery paths.

## 13. Practice lab: make a small change from start to finish

Use a disposable folder so the exercise cannot damage an important project.

~~~bash
mkdir morrow-git-lab
cd morrow-git-lab
git init
echo "First note" > notes.txt
git add notes.txt
git commit -m "Add first note"
~~~

Now edit the file:

~~~bash
echo "Second note" >> notes.txt
git status
git diff
git add notes.txt
git diff --cached
git commit -m "Extend the notes"
git log --oneline --graph
~~~

Check that you can answer these questions:

- What changed between the two commits?
- Why did git diff show nothing after staging?
- What does git diff --cached show before the second commit?
- Which command would you use to inspect the first commit?
- What would you check before pushing to a remote?

**Expected result:** the repository has two commits and a clean working tree. If your result differs, run git status and compare it with each step rather than starting over immediately.

## Visual and video learning

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official overview of Git, configuration, staging, commits and branches.
- [Learn Git Branching](https://learngitbranching.js.org/) — interactive visual exercises for commits, branches, merges and remotes.
- [Pro Git book](https://git-scm.com/book/en/v2) — detailed reference for Git concepts and commands.
- [Git command reference](https://git-scm.com/docs) — authoritative command behavior and options.

## Sources

- [Git documentation](https://git-scm.com/docs)
- [Pro Git](https://git-scm.com/book/en/v2)
- [GitHub Docs: About Git](https://docs.github.com/en/get-started/using-git/about-git)
- [GitHub Docs: Getting started with Git](https://docs.github.com/en/get-started/using-git/getting-started-with-git)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
