# Git submodules: use them deliberately

A submodule lets one Git repository include another repository at a specific commit. The parent project records which commit of the nested repository it expects; it does not automatically track the nested repository's latest branch.

Submodules are useful when a dependency must remain a separate Git project. They add setup and update steps, so do not use them when a normal package manager or a simple vendored directory is a better fit.

## Add a submodule

```bash
git submodule add https://github.com/OWNER/SHARED-LIBRARY.git vendor/shared-library
git status
git diff --cached
git commit -m "Add shared library submodule"
```

Git creates or updates a `.gitmodules` file and records the selected commit of the submodule.

## Clone a project that uses submodules

Use:

```bash
git clone --recurse-submodules https://github.com/OWNER/PROJECT.git
```

If you already cloned without initializing submodules:

```bash
git submodule update --init --recursive
```

## Update a submodule

Move into the submodule directory, fetch and check out the intended commit or branch according to the project's policy. Then return to the parent repository and commit the updated submodule pointer.

A common command to initialize and update to the commit recorded by the parent is:

```bash
git submodule update --init --recursive
```

This checks out the commit recorded by the parent project; it does not mean “always download the newest version”.

## Common surprises

- A submodule directory may appear empty until initialized.
- The parent repository records a commit pointer, not all nested files as ordinary parent files.
- Changes made inside a submodule must be committed in that submodule's own repository.
- After changing the submodule commit, commit the updated pointer in the parent repository.
- CI must initialize submodules if the build needs their contents.

## Before choosing submodules

Ask whether a package manager, a separate build dependency or a simple copy would be easier for contributors. If you choose submodules, document clone and update commands in the README.

## References

- [Git Book: Submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules)
- [Git submodule reference](https://git-scm.com/docs/git-submodule)
