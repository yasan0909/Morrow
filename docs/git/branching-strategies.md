# Branching strategies that fit the team

A branching strategy is an agreement about how changes move from an idea to a released version. There is no single best strategy for every team. Choose the simplest model that supports your release process and review needs.

## The shared principles

- Keep the default branch in a state the team is comfortable integrating from.
- Make changes on focused branches when review or isolation is useful.
- Integrate regularly to reduce long-lived divergence.
- Make the merge method and release process explicit.
- Protect important branches with checks and review appropriate to the project's risk.

## Short-lived feature branches

A contributor creates a branch, makes a focused change, opens a pull request and merges it after checks and review.

**Works well when:** changes can be reviewed and integrated frequently, and the default branch is kept healthy.

**Watch for:** branches that live for weeks, large pull requests, or checks that take so long people avoid running them.

## Trunk-based development

Contributors integrate small changes into a shared mainline frequently. Teams may use short-lived branches or commit directly under strict controls.

**Works well when:** automation is reliable, releases can be made from the mainline, and incomplete features can be safely hidden behind feature flags.

**Watch for:** weak tests, unreviewed changes and feature flags that are never removed.

## Git Flow-style models

Some teams maintain separate branches for ongoing development, releases and urgent fixes.

**Works well when:** the product has scheduled releases and multiple supported versions.

**Watch for:** unnecessary process overhead in projects that deploy continuously. A branching model should reflect the release reality, not add ceremony for its own sake.

## Choosing a merge method

| Method | History effect | Consider it when |
|---|---|---|
| Merge commit | Preserves the branch join in history | The team values explicit branch context |
| Squash merge | Combines a PR's changes into one commit | Each PR should appear as one logical change |
| Rebase merge | Replays commits onto the target branch | A linear history is preferred and commits are well formed |

Agree on one default and document exceptions. The exact options available depend on repository settings.

## Visual comparison

```mermaid
gitGraph
  commit id: "main start"
  branch feature
  checkout feature
  commit id: "feature work"
  commit id: "more work"
  checkout main
  commit id: "main update"
  merge feature id: "merge commit"
```

This shows the shape of a merge-based history. A squash or rebase merge produces a different history shape; the choice is about collaboration and traceability, not which graph looks nicest.

## A practical default for a small project

1. Use `main` as the default branch.
2. Create short-lived branches for changes that need isolation or review.
3. Keep each PR focused.
4. Require the relevant tests and at least one review when the project risk warrants it.
5. Delete merged branches when they are no longer needed.
6. Tag releases using a consistent versioning policy.

## Further reading

- [Git branching](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [GitHub: About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [GitHub: Merging a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)
