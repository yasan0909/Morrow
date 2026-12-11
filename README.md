# Morrow

<p align="center"><img src="assets/morrow-mark.svg" alt="Morrow — A practical place to get better at building software" width="100%"></p>

**A practical, hands-on field guide to Git, GitHub and the craft of building software.**

Morrow is an open learning repository for people who want to understand the tools and decisions behind real software projects. It starts with version control, then moves through collaboration, testing, automation, security, releases and open source.

The goal is simple: explain the thing, show when to use it, give a safe example, and point to the source documentation. No filler chapters and no pretending one workflow fits every project.

<p align="center">
  <a href="languages/fa/README.md">FA · فارسی</a> ·
  <a href="languages/ru/README.md">RU · Русский</a> ·
  <a href="languages/zh/README.md">中文</a>
</p>

---

## Choose a path

| I want to… | Start here |
|---|---|
| Understand the basics of version control | [Git essentials](docs/git/README.md) |
| Make commits and understand project history | [Commits and history](docs/git/commits-and-history.md) |
| Work with branches and choose merge or rebase | [Branching strategies](docs/git/branching-strategies.md) |
| Sync a local project with GitHub | [Remotes and syncing](docs/git/remotes-and-sync.md) |
| Mark a version and prepare a release | [Tags and releases](docs/git/tags-and-releases.md) |
| Pause work or use two branches in separate folders | [Stash and worktrees](docs/git/stash-and-worktrees.md) |
| Include another Git repository as a dependency | [Submodules](docs/git/submodules.md) |
| Set up a clear repository | [Repository setup](docs/github/repository-setup.md) |
| Work with issues and plan tasks | [Issues and Projects](docs/github/issues-and-projects.md) |
| Keep a repository healthy over time | [Repository maintenance](docs/github/repository-maintenance.md) |
| Open and review pull requests | [GitHub workflow](docs/github/README.md) · [Review guide](docs/github/reviewing-pull-requests.md) |
| Run tests and automated checks | [Automation and CI](docs/automation/README.md) · [Workflow patterns](docs/automation/workflow-patterns.md) · [Testing strategy](docs/software-engineering/testing-strategy.md) |
| Design a predictable HTTP API | [API design](docs/software-engineering/api-design.md) |
| Improve project security | [Security basics](docs/security/README.md) |
| Diagnose a problem without guessing | [Troubleshooting](docs/troubleshooting/README.md) |
| Find a term | [Glossary](docs/glossary.md) |

## What to expect from a Morrow guide

- **Task-first:** start with the problem you are trying to solve.
- **Step-by-step:** commands appear with context, not as unexplained lists.
- **Honest about risk:** destructive commands and security-sensitive steps are called out.
- **Examples you can adapt:** examples state their assumptions and are not presented as universal.
- **Trade-offs included:** learn why a method fits and when it does not.
- **Source-led:** official references are linked for behavior that can change.
- **Readable by design:** short sections, useful tables and diagrams only when they clarify a process.

## Suggested learning route

```mermaid
flowchart TD
  A[Git basics] --> B[Branches and history]
  B --> C[GitHub repositories]
  C --> D[Issues and pull requests]
  D --> E[Testing and CI]
  E --> F[Security and releases]
  F --> G[Open-source contribution]
```

You do not need to follow every step in order. Start from the task in front of you and use the links to fill in the missing knowledge.

## Repository map

- [Git](docs/git/README.md) — snapshots, staging, commits, branches, remotes, history and releases.
- [GitHub](docs/github/README.md) — repository setup, issues, pull requests, reviews and collaboration.
- [Automation](docs/automation/README.md) — continuous integration and GitHub Actions.
- [Software engineering](docs/software-engineering/README.md) — testing, API design and maintainable systems.
- [Security](docs/security/README.md) — secrets, permissions, dependencies and responsible reporting.
- [Open source](docs/open-source/README.md) — finding projects and making useful contributions.
- [Developer tools](docs/developer-tools/README.md) — choosing a practical toolchain.
- [Troubleshooting](docs/troubleshooting/README.md) — a calm, repeatable debugging process.
- [Glossary](docs/glossary.md) — concise definitions and links.

## Languages

English is the source edition. Translations are separate Markdown editions so each language can have a clear reading flow. See [available languages](languages/README.md). Translations are expanded progressively; if a page is not yet translated, the language index should point readers to the English source rather than imply that a translation exists.

## Contribute

Found a mistake, unclear explanation or missing example? Open an [issue](https://github.com/yasan0909/Morrow/issues) with the page name and a specific suggestion. For larger changes, read [CONTRIBUTING.md](CONTRIBUTING.md).

Please do not include passwords, private keys, access tokens or private customer data in public issues or pull requests.

## Primary references

- [Pro Git book](https://git-scm.com/book/en/v2)
- [Git documentation](https://git-scm.com/docs)
- [GitHub Docs](https://docs.github.com/)
- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions documentation](https://docs.github.com/actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)

---

Morrow is a learning resource, not a substitute for checking documentation for the exact version and environment you use.
