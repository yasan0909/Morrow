# Commits and history: read what Git has recorded

A commit is a recorded point in a repository's history. Good commits help a future reader understand what changed, why it changed and how to find the source of a regression. History is not only an audit trail; it is a debugging and collaboration tool.

## 1. What a commit contains

A commit points to a tree representing the project state and stores metadata such as:

- author identity and timestamp;
- committer identity and timestamp;
- a commit message;
- one or more parent commit IDs;
- the tree object for the recorded project state.

Most ordinary commits have one parent. A root commit has no parent. A merge commit can have multiple parents. Git identifies objects by cryptographic object IDs; a shortened ID is convenient for display but should not be treated as a permanent human-readable name.

Thinking of each commit as a complete conceptual snapshot is useful, but it is not accurate to imagine that every commit must duplicate every file byte-for-byte. Git stores objects efficiently and can reuse content between versions.

## 2. Prepare a focused commit

Start by checking the repository and unstaged changes:

~~~bash
git status
git diff
~~~

Stage only the files that belong to this change:

~~~bash
git add src/parser.js tests/parser.test.js
git diff --cached
git commit -m "Handle empty parser input"
~~~

The staged diff is the content the next commit will record. If it contains unrelated edits, generated files or credentials, stop and correct the staging area.

### Stage interactively

For a file containing several unrelated edits, git add -p can stage selected hunks:

~~~bash
git add -p src/parser.js
~~~

Git presents a patch hunk and asks what to do. Read the prompt carefully. Common choices include staging a hunk, skipping it, splitting it or editing it. The exact options can vary with Git version and context.

Interactive staging is useful when one file contains more than one logical change. It is not a substitute for reviewing the final staged diff.

## 3. Write commit messages that help the next person

A commit subject should describe the change in concrete terms.

| Weak message | More useful message |
|---|---|
| update | Document local setup requirements |
| fix bug | Handle empty search queries |
| changes | Reject expired session tokens |
| final | Add pagination to task listing |

A useful message starts with an action or outcome, describes one coherent change, avoids claiming more than the commit does and provides context in the body when the reason is not obvious.

A body can explain motivation, trade-offs or compatibility impact:

~~~text
Handle empty search queries

The search endpoint accepts an empty string from the UI.
Return an empty result set instead of constructing an invalid
query. Add regression coverage for the empty-input case.
~~~

Teams may adopt a convention such as Conventional Commits, but no convention is universal. If a project requires one, follow its documented format.

## 4. Inspect history at different levels

~~~bash
git log
git log --oneline
git log --oneline --graph --decorate --all
git show HEAD
git show --stat HEAD
git show --format=fuller HEAD
~~~

- git log shows commits reachable from the selected reference.
- --oneline makes output compact.
- --graph draws a text graph of branch history.
- --decorate displays branch and tag names.
- --all includes commits reachable from all refs known locally.
- git show displays a commit and its patch by default.
- --stat summarizes which files changed.

To inspect a particular commit, use its ID:

~~~bash
git show <commit-id>
~~~

To inspect a particular file's history:

~~~bash
git log --oneline -- path/to/file
git log -p -- path/to/file
~~~

The first lists commits that changed the path; the second also shows patches. File history can be affected by renames and path changes, so inspect surrounding history when a file appears to start unexpectedly.

## 5. Compare the right things

~~~bash
git diff                 # working tree compared with index
git diff --cached        # index compared with HEAD
git diff HEAD            # working tree and index compared with HEAD
git diff main..feature   # compare the two named commit trees
git diff main...feature  # compare feature with the merge base of main and feature
~~~

The two-dot and three-dot forms are not interchangeable. In a diff, A..B compares the trees at A and B. A...B compares the merge base of A and B with B, which is often useful when reviewing a topic branch.

For a pull request, the three-dot comparison often answers “what did this branch introduce since it diverged from the target?” Always verify which branches are being compared.

### Compare one file

~~~bash
git diff main...feature -- src/parser.js
~~~

This narrows the review to one path. It is useful when a branch changes many files and you want to understand a specific behavior.

## 6. Find the source of a regression with bisect

When you know a revision where a behavior worked and a revision where it fails, git bisect can perform a binary search through history.

Start from the affected revision:

~~~bash
git bisect start
git bisect bad
git bisect good <known-good-commit>
~~~

Git checks out a candidate commit between the known good and bad points. Run the same reliable test, then report the result:

~~~bash
git bisect good
# or:
git bisect bad
~~~

Repeat until Git identifies the first commit in the search range that introduced the regression. Then leave bisect mode:

~~~bash
git bisect reset
~~~

Important limitations:
- The test must be reliable and repeatable.
- A candidate commit may not build or may not contain the test environment.
- If a revision cannot be tested, use git bisect skip rather than guessing.
- A good/bad label is relative to the exact behavior you are testing.

### Automate a bisect test

For a deterministic test script that exits with status 0 for good and non-zero for bad, Git can run the script at each candidate:

~~~bash
git bisect start
git bisect bad
git bisect good <known-good-commit>
git bisect run ./scripts/check-regression.sh
git bisect reset
~~~

The script must be safe to run repeatedly and should not modify shared services or production data. Make sure its exit codes mean what you intend.

## 7. Understand blame without misusing it

~~~bash
git blame -L 20,45 src/parser.js
~~~

Blame shows the commit that last changed each displayed line. It is useful for navigating to a change and finding the associated discussion. It does not prove who is responsible for a defect, why the line was written or whether the named author made the original design decision. A line may have been copied, moved or mechanically reformatted.

Use blame as a starting point, then inspect the commit, surrounding code, issue and pull request.

## 8. Amend a commit carefully

If the most recent commit is local and has not been shared, you may amend its message or add a forgotten file:

~~~bash
git add path/to/forgotten-file
git commit --amend
~~~

To change only the message:

~~~bash
git commit --amend -m "Improve parser validation"
~~~

Amending creates a new commit ID. Avoid amending a commit that collaborators may already have based work on. If a commit is already public, coordinate and usually add a corrective commit instead of silently rewriting shared history.

## 9. Cherry-pick a specific commit

Cherry-pick applies the change introduced by an existing commit onto the current branch:

~~~bash
git switch release/2.x
git cherry-pick <commit-id>
~~~

This can be useful for applying a narrowly scoped fix to a maintenance branch. It creates a new commit with a different ID. The same logical change may then exist in more than one branch, so record the source commit or related PR in the message when useful.

If a conflict occurs, inspect the files and resolve them based on the target branch's context. To stop an in-progress cherry-pick, use git cherry-pick --abort when Git reports that a cherry-pick is active. Do not use it as a general undo command outside that state.

## 10. Common history mistakes

| Mistake | Why it causes trouble | Better habit |
|---|---|---|
| Commit every file with git add . | Can include generated files or secrets | Review status and staged diff |
| Use vague messages | Makes history hard to search | Describe the actual behavior change |
| Amend shared commits | Changes IDs others may depend on | Coordinate or add a corrective commit |
| Treat blame as proof of fault | Ignores context and code movement | Inspect the commit and discussion |
| Compare the wrong refs | Produces a misleading review | Confirm branch names and merge base |
| Run bisect with a flaky test | Produces unreliable results | Stabilize the test or skip untestable revisions |

## 11. Practice lab

In a disposable repository:

1. Create a file and commit it.
2. Change two separate lines.
3. Use git add -p to stage only one change.
4. Inspect git diff and git diff --cached.
5. Commit the staged change with a descriptive message.
6. Inspect it using git show.
7. Make another commit and compare the two revisions.
8. Use git log -- path/to/file to inspect file history.

You should be able to explain why the unstaged edit was not included in the first commit. If not, revisit the working-tree/index model in the [Git overview](README.md).

## Visual and video learning

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official video introducing commits and history.
- [Learn Git Branching](https://learngitbranching.js.org/) — interactive visualization of commits, branches and history changes.
- [Pro Git: Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) — detailed reading on staging and committing.

## Sources

- [Git: git-log](https://git-scm.com/docs/git-log)
- [Git: git-diff](https://git-scm.com/docs/git-diff)
- [Git: git-bisect](https://git-scm.com/docs/git-bisect)
- [Git: git-blame](https://git-scm.com/docs/git-blame)
- [Git: git-commit](https://git-scm.com/docs/git-commit)

---
[Back to Git index](README.md) · [Morrow home](../../README.md)
