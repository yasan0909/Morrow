# Git submodules: use nested repositories deliberately

A submodule lets one Git repository include another repository at a specific commit. The parent project records which commit of the nested repository it expects; it does not automatically track the nested repository's latest branch.

Submodules are useful when a dependency must remain a separate Git project with its own history and maintainers. They add setup, access and update steps, so they are not the default answer for every shared folder.

## 1. Understand what the parent repository stores

A submodule is not simply a normal folder copied into the parent repository. The parent records:
- a path where the submodule is checked out;
- the source URL in a .gitmodules file;
- a specific commit reference for the nested repository.

This makes the parent project reproducible: a checkout points to the expected submodule commit, even if the nested repository later moves forward.

It also means a submodule can look empty or incomplete until it is initialized.

## 2. When submodules make sense

Consider a submodule when:
- the nested project is maintained independently;
- it has its own contributors, issues and release cycle;
- the parent must pin an exact revision;
- consumers need the nested repository's history;
- the project has a deliberate policy for updating the pinned revision.

Consider a package manager when the dependency is a published library with versioned releases. Consider a normal directory when the code is tightly coupled and should be reviewed and versioned with the parent. Consider a monorepo when several components need coordinated changes and shared tooling.

Submodules can be a poor fit when contributors are unfamiliar with Git, when CI frequently forgets initialization, or when the parent expects the nested directory to update automatically.

## 3. Add a submodule

~~~bash
git submodule add https://github.com/OWNER/SHARED-LIBRARY.git vendor/shared-library
git status
git diff --cached
~~~

Git creates or updates .gitmodules and records the selected commit of the submodule. Review both the file and the submodule pointer before committing:

~~~bash
git add .gitmodules vendor/shared-library
git commit -m "Add shared library submodule"
~~~

Use a clear path that explains the role of the dependency. Do not place a submodule in a path that already contains valuable files unless you have deliberately planned the migration.

## 4. Clone a project that uses submodules

The easiest initial clone is:

~~~bash
git clone --recurse-submodules https://github.com/OWNER/PROJECT.git
~~~

If you already cloned without initializing submodules:

~~~bash
git submodule update --init --recursive
~~~

The recursive option matters when a submodule itself contains nested submodules. If a submodule is private, the person or CI job cloning the parent must also have access to it.

## 5. Understand update behavior

A normal update checks out the commit recorded by the parent project:

~~~bash
git submodule update --init --recursive
~~~

This does not mean “always download the newest version”. It means “make the submodule working tree match the commit this parent expects”.

To move to a newer revision, enter the submodule directory, fetch and choose the intended commit or branch according to the project's policy. Then return to the parent repository and commit the updated pointer.

~~~bash
cd vendor/shared-library
git fetch
git switch main
git pull --ff-only
cd ../..
git status
git diff --submodule
~~~

The example assumes the nested repository uses main and permits fast-forward updates. Many projects pin a reviewed tag or commit instead. Do not update a dependency blindly just because a newer commit exists.

After choosing and testing the intended revision, commit the changed submodule pointer in the parent:

~~~bash
git add vendor/shared-library
git commit -m "Update shared library revision"
~~~

## 6. Detached HEAD inside a submodule

A submodule is commonly checked out at the exact commit recorded by the parent, not at the tip of a local branch. This may leave the submodule in a detached HEAD state.

That is expected when the parent pins a commit. If you need to make changes inside the nested repository, switch to an appropriate branch first, commit and push those changes to the nested repository, then update the pointer in the parent.

Do not confuse a detached HEAD with data loss. It means HEAD points directly to a commit rather than following a branch name.

## 7. CI and automation considerations

A workflow that checks out a project with submodules must initialize them. For GitHub Actions, the checkout action supports submodule configuration. A typical step is:

~~~yaml
- uses: actions/checkout@v4
  with:
    submodules: recursive
~~~

Use this only when the build actually needs the submodule content. Private submodules require credentials and a deliberate access design; never expose broad credentials to untrusted pull-request code.

Review the current action documentation before relying on a particular major version or input.

## 8. Common surprises

- A submodule directory may appear empty until initialized.
- The parent repository records a commit pointer, not all nested files as ordinary parent files.
- Changes made inside a submodule must be committed in that submodule's own repository.
- After changing the submodule commit, commit the updated pointer in the parent.
- CI must initialize submodules if the build needs their contents.
- A private submodule needs access permissions separate from the parent.
- Moving or renaming a submodule path requires updating the parent configuration carefully.

## 9. Troubleshooting

| Symptom | Likely cause | What to do |
|---|---|---|
| Directory is empty | Submodule not initialized | Run recursive init/update |
| Submodule shows modified | Checked-out commit differs from parent pointer | Inspect the nested repository and intended revision |
| CI cannot clone it | Missing access or checkout configuration | Check permissions and submodule setup |
| Detached HEAD appears | Parent pins an exact commit | Expected for a pinned checkout |
| Parent does not show nested file edits | Changes are inside a separate repository | Commit in the submodule, then update parent pointer |

## Practice lab

Use two disposable repositories that you own:

1. Create a small library repository and commit a README.
2. Create a parent repository.
3. Add the library as a submodule.
4. Clone the parent into a second folder with recursive submodules.
5. Confirm the library is checked out at the recorded commit.
6. Add a commit to the library.
7. Update the submodule pointer in the parent and commit it.
8. Clone the parent again and verify the new pinned revision is restored.

This exercise shows why the parent repository tracks a commit reference rather than a floating dependency version.

## Sources

- [Pro Git: Submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules)
- [Git: git-submodule](https://git-scm.com/docs/git-submodule)
- [GitHub Actions: checkout action](https://github.com/actions/checkout)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
