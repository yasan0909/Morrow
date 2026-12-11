# Remotes and syncing: move changes between repositories safely

A remote is a named reference to another Git repository. It is commonly hosted on GitHub, but Git itself does not require a hosting service. Remotes let you publish commits, receive other people's commits and collaborate through branches or forks.

The most important habit is to inspect the destination and current branch before sending or integrating changes. A successful command can still send work to the wrong repository if the remote is misconfigured.

## 1. Understand local and remote references

A local branch such as main is a reference in your clone. A remote-tracking branch such as origin/main is your local record of the last known state of the remote branch. It updates when you fetch.

A remote name such as origin is only a shortcut for a repository URL. It is not a special Git server and can be renamed.

~~~bash
git remote -v
git branch --show-current
git branch -vv
~~~

- git remote -v displays fetch and push URLs.
- git branch --show-current confirms the checked-out branch.
- git branch -vv shows local branches and their upstream tracking references.

Before pushing, check that the push URL points to the intended destination and that the current branch is the one you mean to publish.

## 2. Add, rename or change a remote

Add a remote:

~~~bash
git remote add origin https://github.com/OWNER/REPOSITORY.git
~~~

Rename an existing remote:

~~~bash
git remote rename origin upstream
~~~

Change its URL:

~~~bash
git remote set-url origin https://github.com/OWNER/REPOSITORY.git
~~~

Do not add another remote named origin if one already exists. If Git reports that the name is already in use, inspect the existing configuration rather than deleting it blindly.

To remove a remote name from local configuration:

~~~bash
git remote remove old-remote
~~~

This removes the local remote configuration; it does not delete the repository hosted at that URL.

## 3. Clone a repository

A clone creates a local repository with history and a working tree:

~~~bash
git clone https://github.com/OWNER/REPOSITORY.git
cd REPOSITORY
git remote -v
git status
~~~

By default, the clone configures a remote named origin for the source URL. The checked-out branch depends on the remote's default branch.

For a shallow clone, Git can limit the amount of history downloaded:

~~~bash
git clone --depth 1 https://github.com/OWNER/REPOSITORY.git
~~~

A shallow clone can be useful for some automation or quick inspection, but it does not contain the full history. Operations that need older commits or complete ancestry may require fetching more history.

## 4. Fetch before integrating

~~~bash
git fetch origin
git branch -r
git log --oneline --graph --decorate --all
~~~

Fetch downloads objects and updates remote-tracking references such as origin/main. It does not merge downloaded commits into your current branch.

Inspect what arrived:

~~~bash
git log --oneline HEAD..origin/main
git diff HEAD..origin/main
~~~

These commands assume origin/main is the branch you want to compare. If the remote uses a different default branch, replace it.

Fetch is a good first step when:
- you want to see what collaborators published;
- a push was rejected;
- you are updating a local feature branch;
- you need to inspect a remote tag or branch;
- you want to avoid integrating changes automatically.

## 5. Publish a new branch

~~~bash
git switch -c docs/improve-readme
# Make a focused change and commit it.
git add README.md
git commit -m "Clarify project setup"
git push -u origin docs/improve-readme
~~~

The -u option sets the upstream tracking relationship. After it is configured, plain git push and git pull can usually infer the remote and branch.

If the push fails:
- verify the remote URL;
- confirm you have write access;
- check whether the branch is protected;
- inspect the exact error;
- do not expose credentials while troubleshooting.

## 6. Pull is fetch followed by integration

git pull downloads remote changes and then integrates them into the current branch. Depending on configuration and options, the integration may use merge or rebase.

A cautious workflow separates the steps:

~~~bash
git fetch origin
git log --oneline HEAD..origin/main
git diff HEAD..origin/main
git merge origin/main
~~~

This allows you to inspect incoming commits before merging. It is not always necessary to use this longer sequence, but it is valuable when you are learning or when the repository has important local work.

If the team uses rebase for local branches, the final command may be:

~~~bash
git rebase origin/main
~~~

Do not switch between merge and rebase policies casually on a shared branch. Follow the repository's documented convention.

## 7. Understand a non-fast-forward rejection

A common message says the push was rejected because the remote contains work that you do not have locally. This protects the remote from losing commits.

Do not immediately run git push --force.

A safer sequence:

1. Check the current branch and working tree.
2. Fetch the remote.
3. Inspect the incoming commits.
4. Compare the local and remote histories.
5. Integrate remote changes using merge or rebase according to policy.
6. Resolve conflicts and run tests.
7. Push again.

~~~bash
git status
git branch --show-current
git fetch origin
git log --oneline --left-right HEAD...origin/main
~~~

The left/right markers help identify commits reachable from one side but not the other. Replace the branch name when necessary.

## 8. Force push: exceptional, not routine

A force push updates a remote branch even when the update is not a fast-forward. It can remove commits from the branch's visible history and disrupt collaborators.

If rewriting a private branch is genuinely required, coordinate first and understand the remote state. --force-with-lease is safer than plain --force because it checks that the remote reference has not changed unexpectedly:

~~~bash
git push --force-with-lease
~~~

This is still a history-rewriting operation, not a general repair command. Never use it to bypass a rejection you have not understood. Avoid force-pushing shared or protected branches.

## 9. Work with a fork and an upstream repository

A fork-based contribution workflow often uses:
- origin: your fork, where you have write access;
- upstream: the original project, where maintainers publish canonical history.

Add the original project as upstream:

~~~bash
git remote add upstream https://github.com/ORIGINAL-OWNER/PROJECT.git
git remote -v
~~~

Fetch its latest work:

~~~bash
git fetch upstream
~~~

Update your local default branch according to the project's policy:

~~~bash
git switch main
git merge upstream/main
git push origin main
~~~

Some projects prefer git rebase upstream/main for local work. Follow their contribution guide. Do not push to the original repository unless you have permission.

## 10. Push and fetch multiple branches deliberately

To publish one named branch:

~~~bash
git push origin feature/search
~~~

To fetch all configured remotes:

~~~bash
git fetch --all
~~~

Fetching all remotes can be useful when working with both a fork and upstream. It does not merge all branches into your current branch.

Avoid broad push options until you understand which refs they publish. A command that publishes every local branch or tag may expose work that was not intended to be public.

## 11. Authentication is separate from Git identity

The user.name and user.email settings identify commit authorship. They do not authenticate you to GitHub.

For HTTPS, Git uses a credential manager or another supported authentication flow. For SSH, the client uses an SSH key registered with the hosting account. Never paste a personal access token or private SSH key into a chat, issue, README or terminal screenshot.

For an authentication failure:
- confirm whether the remote URL uses HTTPS or SSH;
- verify the account has access to the repository;
- check the configured credential manager or SSH key;
- ensure the credential has the required scope;
- revoke and replace a credential if it may have leaked.

See [GitHub's authentication documentation](https://docs.github.com/en/authentication) for current account and credential flows.

## 12. Common remote problems

| Symptom | What to inspect | Safer next step |
|---|---|---|
| remote origin already exists | git remote -v | Update or rename the existing remote if appropriate |
| Authentication failed | URL type, credential helper, account access | Repair the intended credential flow; never share secrets |
| Repository not found | URL spelling and account permission | Confirm the repository exists and is accessible |
| Permission denied | Account, SSH key or token permissions | Verify write access and branch rules |
| Non-fast-forward rejection | Local and remote history | Fetch, inspect, integrate, then push |
| Wrong branch pushed | Current branch and push destination | Stop and assess impact; coordinate any correction |
| Remote branch missing locally | Fetch state | Run git fetch and inspect remote-tracking branches |

## Practice lab: fork workflow

Use a repository you own or a public project whose contribution instructions permit forks.

1. Fork the repository on GitHub.
2. Clone your fork.
3. Add the original repository as upstream.
4. Run git remote -v and identify both destinations.
5. Create a small documentation branch.
6. Commit and push the branch to origin.
7. Open a pull request against the original project only if the change is useful and follows its contribution policy.

Do not experiment with force-push or destructive history changes on a real shared project.

## Video and visual learning

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official overview that introduces the difference between Git and GitHub.
- [Learn Git Branching](https://learngitbranching.js.org/) — visual exercises for local and remote branch behavior.
- [GitHub Docs: Git and GitHub learning resources](https://docs.github.com/en/get-started/start-your-journey/git-and-github-learning-resources) — official collection of tutorials, courses and community resources.

## Sources

- [Pro Git: Working with Remotes](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes)
- [Git: git-remote](https://git-scm.com/docs/git-remote)
- [Git: git-fetch](https://git-scm.com/docs/git-fetch)
- [Git: git-push](https://git-scm.com/docs/git-push)
- [GitHub Docs: About remote repositories](https://docs.github.com/en/get-started/git-basics/about-remote-repositories)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
