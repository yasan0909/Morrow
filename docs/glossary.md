# Glossary: terms used throughout Morrow

This glossary gives concise definitions and links to practical guides. It is a navigation aid, not a replacement for the detailed documentation of Git, GitHub or the relevant technology.

| Term | Meaning |
|---|---|
| API | A defined interface through which software components communicate. See [API design](software-engineering/api-design.md). |
| Artifact | A file or output produced by a build or workflow run. See [Automation](automation/README.md). |
| Authentication | The process of establishing who a caller is. |
| Authorization | The decision about what an authenticated caller is allowed to do. See [Security](security/README.md). |
| Branch | A movable name pointing to a commit; used to isolate a line of work. See [Branching](git/branching-strategies.md). |
| Branch protection | Repository rules that restrict how important branches can be changed. |
| Cache | Stored data reused to make later operations faster; not a source of truth. |
| CI | Continuous integration: automated checks run as changes are proposed or integrated. See [Automation](automation/README.md). |
| Clone | A local copy of a repository and its Git history. |
| Commit | A recorded project snapshot with metadata and parent history. See [Commits and history](git/commits-and-history.md). |
| Conflict | A situation where Git cannot automatically combine changes. |
| Continuous delivery | A practice of keeping software in a releasable state through repeatable automation. |
| Continuous deployment | Automatically releasing a validated change to a target environment. |
| Dependency | A package, library, service or tool that a project relies on. |
| Detached HEAD | A state where HEAD points directly to a commit rather than following a branch name. |
| Fetch | Download remote objects and refs without integrating them into the current branch. |
| Feature flag | A configuration-controlled switch that changes whether a feature is active. |
| Fork | A server-side copy of a repository under another account or organization. |
| HEAD | The reference to the currently checked-out commit or branch position. |
| Idempotency | A property where repeating an operation has the same intended effect as performing it once. |
| Index | Git's staging area: the content prepared for the next commit. |
| Integration test | A test that checks behavior across a component or service boundary. |
| Issue | A tracked discussion about a bug, task, question or proposal. |
| Least privilege | Giving a person, process or integration only the access it needs. |
| Merge | Integrate histories from different lines of development. |
| Pull | Fetch remote changes and integrate them into the current branch. |
| Pull request | A GitHub proposal to review and integrate changes. See [GitHub in practice](github/README.md). |
| Rebase | Replay commits onto a different base, creating new commit IDs. |
| Remote | A named reference to another repository. See [Remotes and syncing](git/remotes-and-sync.md). |
| Repository | Project files together with their tracked history and metadata. |
| Revert | Create a new commit that reverses the effect of an earlier commit. |
| Runner | The environment that executes a GitHub Actions job. |
| Staging | Selecting changes for inclusion in the next commit. |
| Static analysis | Automated examination of code without running the program. |
| Tag | A named reference commonly used to mark a release or important commit. |
| Test double | A mock, stub or fake used in place of a dependency during a test. |
| Upstream | A remote that represents the source repository in a fork-based workflow. |
| Working tree | The checked-out files and current local edits. |
| Workflow | A GitHub Actions automation definition made of events, jobs and steps. |

## How to use this glossary

- If you need a short definition, start here.
- If you need to perform a task, follow the linked guide.
- If a term has a formal or version-specific definition, check the official reference linked from that guide.
- If a definition is unclear or missing, open an issue with the term and the context where you encountered it.

## Related guides

[Git](git/README.md) · [GitHub](github/README.md) · [Automation](automation/README.md) · [Software engineering](software-engineering/README.md) · [Security](security/README.md) · [Troubleshooting](troubleshooting/README.md)
