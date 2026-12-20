# Git internals: objects, references, the index and recovery

<p align="center"><img src="../../assets/git-object-model.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d">
<title id="t">Git's object model</title><desc id="d">Git commits point to trees, trees point to blobs and nested trees, and references point to commits.</desc>
<rect width="1200" height="230" rx="22" fill="#101b2b"/>
<g font-family="Inter,Segoe UI,Arial,sans-serif">
<text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text>
<text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Git's object model</text>
<g><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">References</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Commit</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Tree</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Blob</text></g>
<g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M478 140h24m-8 -7 8 7-8 7"/><path d="M710 140h24m-8 -7 8 7-8 7"/></g>
<text x="42" y="204" fill="#a9bfd5" font-size="14">Names move; objects describe snapshots. Inspect first, never edit .git internals manually.</text>
</g></svg>" width="100%"></p>

Understanding Git's internal model makes commands less mysterious. You do not need to memorize object formats to use Git well, but knowing what Git stores—and what a branch name actually points to—helps when history looks confusing or a recovery operation is needed.

This chapter focuses on the core storage model used by ordinary repositories. It complements the [Git documentation](https://git-scm.com/docs) and the internals chapters of [Pro Git](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain).

## 1. Git stores objects, not a sequence of file copies

Git's object database stores four fundamental object types:

| Object | Purpose | Contains |
|---|---|---|
| Blob | File content | Bytes of a file, without its filename |
| Tree | Directory snapshot | Names, modes and references to blobs or other trees |
| Commit | A project snapshot plus history metadata | Root tree, parent commit(s), author, committer, message |
| Tag | A named reference object | Target object, tagger and annotation |

A filename is not stored inside a blob. The tree object connects a name to an object. This separation is why the same content can be referenced by different paths without storing duplicate blobs.

A commit points to a root tree. That tree points to subtrees and blobs, producing a snapshot of the project. A normal commit also points to its parent commit, creating the history graph.

## 2. Inspect objects safely

Create a small test repository:

~~~bash
mkdir git-object-lab
cd git-object-lab
git init
printf "first line\n" > note.txt
git add note.txt
git commit -m "Add first note"
~~~

Ask Git for the object ID of the file in the index:

~~~bash
git rev-parse :note.txt
~~~

Inspect the object type:

~~~bash
git cat-file -t <object-id>
~~~

For a staged text file, the result should be blob. To view the stored content:

~~~bash
git cat-file -p <object-id>
~~~

Now inspect the latest commit:

~~~bash
git cat-file -p HEAD
~~~

You should see a tree line, author and committer metadata, and the commit message. The tree ID can be inspected with git cat-file -p followed by that tree ID.

Do not edit files under .git/objects manually. Git manages object storage and expects its internal structures to remain consistent.

## 3. Why identical content can have the same object ID

Git identifies objects using a hash of the object type, size and content. If two files have identical content, their blob objects can be shared. The object ID is not a filename and does not encode the directory path.

Modern Git can use SHA-1 or SHA-256 object formats depending on how the repository was initialized. Do not assume every repository uses the same hash length. A short ID is only a convenient abbreviation; Git checks whether it is unambiguous in that repository.

## 4. The index is more than a staging list

The index, often called the staging area, records the content and path information selected for the next commit. It also tracks file modes and other metadata needed to construct a tree.

Inspect it:

~~~bash
git ls-files --stage
~~~

The output includes a mode, object ID and stage number. In ordinary non-conflict entries, the stage is 0. During a merge conflict, Git can temporarily hold multiple stages for a path:

- Stage 1: common ancestor version.
- Stage 2: current branch ("ours") version.
- Stage 3: incoming branch ("theirs") version.

You can inspect a conflict entry with git ls-files -u. This is useful when a merge tool needs to compare the three versions.

## 5. References are movable names

A branch is a reference that points to a commit. HEAD usually points symbolically to the currently checked-out branch. A detached HEAD means HEAD points directly to a commit rather than to a local branch name.

Useful inspection commands:

~~~bash
git symbolic-ref HEAD
git rev-parse HEAD
git show-ref
git branch --show-current
~~~

A branch does not contain a separate copy of the project. It is a movable name. Creating a branch is usually inexpensive because it creates another reference to an existing commit.

Tags are also references, but they are intended to identify meaningful points such as releases. Lightweight tags are simple references; annotated tags create tag objects containing metadata and an optional message.

## 6. What happens during a commit?

At a high level:

1. Git reads the index.
2. It creates tree objects representing the staged directory structure.
3. It creates a commit object pointing to the root tree and parent commit(s).
4. It updates the current branch reference to the new commit.
5. The index and working tree are compared with the new commit.

This explains why editing a file after git add does not silently change the staged content: the index already records the content selected at staging time.

## 7. Packfiles and repository maintenance

Loose objects are convenient for storage, but a repository with many objects benefits from packfiles. Git can compress and store related objects together, reducing disk use and improving transfer efficiency.

Inspect repository storage:

~~~bash
git count-objects -vH
~~~

This reports loose-object and packfile information. Git's maintenance commands can perform housekeeping such as repacking and pruning according to repository configuration and object reachability.

Do not manually delete files from .git/objects or remove packfiles. If storage corruption is suspected, first make a complete copy of the repository directory, then use diagnostic commands such as:

~~~bash
git fsck --full
~~~

git fsck checks object connectivity and validity. It is a diagnostic tool, not a magic repair command. Save its output and investigate before attempting cleanup.

## 8. Reachability: why a deleted branch may not immediately delete commits

A commit remains reachable when a reference can follow parent links to it. Removing a branch name does not necessarily erase the objects immediately. Another branch, tag, reflog entry or other reference may still make the commit reachable.

This is why git reflog can sometimes help recover a commit after a branch was moved or deleted. Reflogs are local records and expire according to configuration. They are not a permanent backup.

To preserve a commit you found, create a new branch:

~~~bash
git branch rescue/important-work <commit-id>
~~~

Then inspect it with git show and compare it with your current branch before deciding how to integrate it.

## 9. Shallow and partial clones

A shallow clone limits how much history is initially downloaded. It can speed up CI jobs when the full history is unnecessary, but commands that need older commits or complete ancestry may behave differently.

A partial clone can defer downloading some objects until they are needed. This can reduce initial transfer for very large repositories, but requires compatible server and client behavior.

Before using either approach, ask:
- Does the workflow need full history for version calculation, changelog generation or git describe?
- Does it need tags?
- Will a build or test inspect files outside the checked-out sparse paths?
- Is the network connection reliable enough for on-demand object retrieval?

For release automation or history-sensitive analysis, verify the clone depth and tag availability explicitly.

## 10. A compact diagnostic sequence

When a Git command gives an unexpected result, gather evidence before changing the repository:

~~~bash
git status --short --branch
git log --oneline --decorate --graph -12
git show-ref
git rev-parse --show-toplevel
git rev-parse HEAD
git count-objects -vH
~~~

Use these commands to answer:
- Which repository am I in?
- Which commit is checked out?
- Which branches and tags point to commits?
- Is the working tree clean?
- Is the object database unusually large?

Do not paste output publicly if it contains private repository names, paths or sensitive project details.

## 11. Practice lab

In a disposable repository:

1. Create two files with identical content and stage both.
2. Use git ls-files --stage to compare their blob IDs.
3. Commit them and inspect the commit with git cat-file -p HEAD.
4. Inspect the root tree and then one blob.
5. Create a branch and compare git show-ref before and after.
6. Delete the test branch and inspect git reflog.
7. Create a rescue branch from a commit you can still identify.

You should be able to explain why the filename belongs in a tree object rather than in a blob, and why deleting a branch name is not the same as immediately erasing every commit it referenced.

## Further reading

- [Git Internals in Pro Git](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain)
- [git cat-file](https://git-scm.com/docs/git-cat-file)
- [git ls-files](https://git-scm.com/docs/git-ls-files)
- [git fsck](https://git-scm.com/docs/git-fsck)
- [git maintenance](https://git-scm.com/docs/git-maintenance)

---
[Back to the Git reference](README.md) · [Morrow home](../../README.md)
