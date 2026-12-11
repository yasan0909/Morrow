# Branching strategies: choose a workflow that fits reality

A branching strategy is an agreement about how changes move from an idea to an integrated or released version. It defines where work begins, how it is reviewed, how it is combined and what the team expects from its default branch.

There is no universally best strategy. A solo maintainer shipping a small tool, a team deploying several times a day and a product supporting multiple release lines have different needs. The right process is the least complicated one that reliably protects the project.

## 1. The concepts behind the graph

A **commit** is a recorded project snapshot with parent links. A **branch** is a movable name pointing to a commit. **HEAD** tells Git what is currently checked out. A branch is not a permanent folder or a separate copy of the entire project.

When you create a branch, you give a name to a starting point:

~~~bash
git switch main
git pull --ff-only
git switch -c feat/export-csv
~~~

This assumes main is the correct base and a fast-forward update is possible. If the pull stops, inspect the divergence instead of forcing the update.

As you commit on the feature branch, its pointer moves forward. The default branch remains where it was until changes are integrated.

## 2. Short-lived feature branches

A common workflow is:

1. Start from the current default branch.
2. Create a focused branch.
3. Make a small, coherent set of commits.
4. Push the branch.
5. Open a pull request.
6. Run checks and request review.
7. Address feedback and update the branch.
8. Merge using the project's chosen method.
9. Delete the branch when it is no longer needed.

~~~bash
git switch main
git pull --ff-only
git switch -c fix/empty-search
# make the change and run tests
git add src/search.js tests/search.test.js
git commit -m "Handle empty search input"
git push -u origin fix/empty-search
~~~

**Strengths:** clear review boundary, easy to isolate work, and a visible discussion record.

**Costs:** branches can drift from the default branch; each branch needs maintenance; a large PR can still be difficult to review.

**Good fit:** many small and medium projects that use pull requests.

Keep branches short-lived. The longer a branch stays separate, the more likely it is to conflict with work integrated by others.

## 3. Trunk-based development

Trunk-based development keeps integration frequent. Contributors make small changes to a shared mainline, sometimes through very short-lived branches. Automated checks and disciplined release practices help keep the mainline healthy.

**Strengths**
- Integration happens early, so divergence is limited.
- Small changes are easier to inspect.
- A healthy mainline can support frequent releases.
- Teams spend less time maintaining long-lived branches.

**Costs**
- The mainline needs trustworthy automated checks.
- Incomplete features may need feature flags or another safe isolation technique.
- Teams need clear ownership of failures and release readiness.

Feature flags are not free: they add states to test and should have owners and removal plans. Do not hide risky or incomplete behavior behind a flag without considering access control and data safety.

## 4. Release branches and Git Flow-style models

Some projects maintain separate branches for ongoing development, supported releases and urgent fixes. This can be useful when several versions must receive maintenance after newer work has started.

A simplified model might include:

- main: the primary development line or latest releasable state;
- release/2.x: stabilization for a supported release family;
- hotfix/2.4.1: a narrowly scoped urgent correction;
- short-lived feature branches for individual changes.

The exact model varies. Git Flow is one named convention, not a requirement for using Git.

**Good fit:** products with scheduled release windows, multiple supported versions or a formal stabilization phase.

**Poor fit:** projects that do not need parallel release lines. Extra branches create extra merge work, backports and policy decisions. Do not adopt a complicated model just because it has a diagram.

## 5. Compare integration methods

A pull request can be integrated in different ways. Repository settings determine which methods are available.

| Method | What happens | History shape | Typical reason to choose it |
|---|---|---|---|
| Merge commit | Git joins source and target histories | Preserves a visible branch join | Keep the PR's branch context |
| Squash merge | The PR's changes become one new commit on target | Compact, one commit per PR | Treat each PR as one logical unit |
| Rebase merge | Commits are replayed onto target | Usually linear | Keep individual commits without a merge node |

### Merge commit

A merge commit has more than one parent and records the join between histories. It is useful when branch topology is meaningful to the team or when the project wants to preserve the original sequence of work.

### Squash merge

Squash merge combines a PR's changes into one commit. It keeps the target history compact, but individual source-branch commits are not retained as separate commits on the target branch. The PR discussion remains on GitHub.

### Rebase merge

Rebase merge replays commits onto the target branch. Replayed commits have new IDs because their parent relationship changes. A linear history can be easier to scan, but do not assume rebase is safe for a branch other people are using.

**Decision rule:** choose a default based on how the team reads history, how it releases and whether individual commits are meaningful. Document exceptions.

## 6. A visual example

~~~mermaid
gitGraph
  commit id: "main start"
  branch feature
  checkout feature
  commit id: "feature work"
  commit id: "tests"
  checkout main
  commit id: "main update"
  merge feature id: "merge"
~~~

The graph illustrates two lines of work that later join. A squash merge or rebase merge would leave a different shape. The shape itself is not a quality score; history should help people understand the project.

## 7. Keep branches small and reviewable

A branch name should communicate the task:

- feat/export-csv
- fix/empty-search
- docs/local-setup
- refactor/payment-boundary
- test/session-expiry

Avoid names that reveal no intent, such as stuff, new-branch or final-final.

A useful pull request is usually:
- focused on one user or maintainer outcome;
- small enough to understand without reconstructing the whole project;
- accompanied by tests or a clear reason tests are not practical;
- explicit about migrations, compatibility and risks;
- linked to the issue or decision that motivated it.

If a PR has unrelated changes, split it where possible. If a change must be large, explain its structure and provide a review guide.

## 8. Keep the default branch healthy

The default branch is often the starting point for new contributors and automation. Protect it in proportion to project risk.

A practical baseline:
- require checks that represent real project quality;
- require review when the project needs another set of eyes;
- prevent accidental force pushes and deletion;
- keep the branch buildable or clearly communicate when it is not;
- make failed checks visible and assign ownership for fixing them.

GitHub branch protection and rulesets have settings that depend on the repository and plan. Check current GitHub documentation rather than assuming every option is available.

## 9. Keep branches synchronized

A feature branch may fall behind the default branch. First fetch and inspect:

~~~bash
git fetch origin
git log --oneline --left-right HEAD...origin/main
~~~

Then choose merge or rebase according to project policy.

Merge the latest default branch into your feature branch when preserving the branch's existing commits is important:

~~~bash
git switch feat/export-csv
git merge origin/main
~~~

Rebase a private feature branch when the team prefers a linear sequence:

~~~bash
git switch feat/export-csv
git rebase origin/main
~~~

Do not rebase a shared branch without coordination. If conflicts appear, resolve each one based on intended behavior, run tests and only then continue. See [Undoing changes](undoing.md) if you need to stop or recover from a rebase.

## 10. Feature flags: separate deployment from release

A feature flag can allow code to be deployed before the feature is enabled for all users. It can reduce the pressure to keep a long-lived feature branch, but it introduces additional states.

Before adding a flag, decide:
- who can enable it;
- what the default state is;
- whether it affects authorization or only presentation;
- how the disabled path is tested;
- how the enabled path is tested;
- what monitoring will reveal failures;
- who removes the flag and when.

A feature flag must never replace server-side authorization. Hiding a button is not a security control.

## 11. Common workflow failures

| Symptom | Likely cause | Better response |
|---|---|---|
| Feature branch has many conflicts | It stayed separate too long | Integrate small changes more frequently |
| PR is difficult to review | Too many unrelated changes | Split by outcome or add a review map |
| Main branch often breaks | Checks are missing, weak or ignored | Add reliable tests and assign ownership |
| Release fixes are repeatedly lost | Backport policy is unclear | Document which branches receive fixes |
| Team rewrites each other's commits | Shared-branch rules are unclear | Avoid rewriting published history |
| Feature flags remain forever | No cleanup owner or date | Track removal as explicit work |

## 12. Choose a starting model

| Project situation | Reasonable starting point |
|---|---|
| Solo project | Default branch for tiny changes; short branches for risky work |
| Small team with pull requests | Short-lived feature branches |
| Team deploying frequently | Trunk-based practices with reliable CI |
| Product maintaining multiple versions | Release branches with an explicit backport policy |
| Open-source project with external contributors | Fork or branch workflow defined by maintainers |

Treat this as a starting point, not a rule. Review the workflow when team size, release cadence or risk changes.

## Practice exercise

Create a disposable repository and try the following:

1. Make an initial commit on main.
2. Create a branch called docs/example.
3. Add a file and commit it.
4. Switch to main and make a different commit.
5. Inspect the graph with git log --oneline --graph --all.
6. Merge the feature branch.
7. Inspect the graph again and identify the merge commit.

Repeat the exercise using a squash merge on GitHub or a rebase in a disposable local repository. Compare the resulting history. Do not experiment with history rewriting in a shared production branch.

## Video and visual practice

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official video covering the core model and branching.
- [Learn Git Branching](https://learngitbranching.js.org/) — interactive visual practice for branches, merges, rebase and remote operations.
- [GitHub Skills](https://skills.github.com/) — free, task-based exercises that run through GitHub.

## Sources

- [Pro Git: Branching](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [Git: git-branch](https://git-scm.com/docs/git-branch)
- [Git: git-merge](https://git-scm.com/docs/git-merge)
- [Git: git-rebase](https://git-scm.com/docs/git-rebase)
- [GitHub: About pull request merges](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
