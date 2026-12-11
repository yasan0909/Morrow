# Commits and history: read what Git has recorded

A commit is a named point in your repository's history. Good commits make it easier to understand why a project changed, find regressions and safely work with other people.

## What a commit contains

A commit records:
- a reference to a project tree (the files and directories at that point);
- zero or more parent commits;
- author and committer metadata;
- a message describing the change.

Most ordinary commits have one parent. A merge commit can have more than one. Git identifies commits by object IDs; the displayed abbreviation is only a shortened form.

## Make a useful commit

First inspect the project:

```bash
git status
git diff
```

Stage only the files that belong in this change:

```bash
git add src/parser.js tests/parser.test.js
git diff --cached
git commit -m "Fix empty input handling"
```

The staged diff is important: it is the content the next commit will record. If it contains unrelated edits or secrets, stop and correct the staging area before committing.

To stage only part of a file, use:

```bash
git add -p
```

Git presents change hunks and asks whether to stage each one. Read each hunk; do not accept it automatically.

## Write messages that help the next reader

A useful subject says what changed, not merely that work happened.

Good:
- `Handle empty search queries`
- `Document local development setup`
- `Reject expired session tokens`

Weak:
- `update`
- `fix stuff`
- `final version`

Keep one commit focused where practical. A commit can contain several files if they form one coherent change.

## Inspect history

```bash
git log --oneline
git log --oneline --graph --decorate --all
git show HEAD
git show --stat HEAD
git diff HEAD~1..HEAD
```

- `git log` lists commits reachable from the selected reference.
- `git show` displays a commit and its changes.
- `git diff A..B` compares the trees named by A and B; it is not the same as asking for every commit between them.

To inspect one file's history:

```bash
git log --oneline -- path/to/file
git blame path/to/file
```

`git blame` identifies the commit that last changed each line. It is a navigation aid, not proof of who is responsible for a bug.

## Compare working states

```bash
git diff                 # working tree vs index
git diff --cached        # index vs current HEAD
git diff HEAD            # working tree + index vs HEAD
git diff main...feature  # changes introduced on feature since its merge base with main
```

The three-dot form is useful when reviewing a topic branch against its base. Confirm the branch names before relying on the result.

## Find a change with bisect

When a regression is somewhere in history and you know one revision that works and one that fails, `git bisect` can narrow the search.

```bash
git bisect start
git bisect bad                 # current revision is affected
git bisect good <known-good-commit>
```

Git checks out candidate commits. Run the same reliable test at each step, then report:

```bash
git bisect good
# or
git bisect bad
```

When finished:

```bash
git bisect reset
```

Do not use a flaky test as the signal. If a candidate cannot be tested, use `git bisect skip`.

## Common mistakes

- **Committing everything with `git add .`:** inspect status first; generated files and local configuration may be included.
- **Changing a published commit casually:** amending or rebasing changes commit IDs. Coordinate before rewriting shared history.
- **Assuming a commit is a backup:** commits help preserve work, but they do not replace backups or remote copies.
- **Using vague messages:** future readers need enough context to understand the change.

## Next steps

- [Undo changes safely](undoing.md)
- [Branching strategies](branching-strategies.md)
- [Git reference](https://git-scm.com/docs)
- [Pro Git: Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository)
