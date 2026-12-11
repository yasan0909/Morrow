<p align="center">
  <img src="assets/morrow-hero.svg" width="100%" alt="Morrow — Learn deeply. Build confidently. Keep improving.">
</p>

<p align="center">
  <a href="https://github.com/yasan0909/Morrow/actions/workflows/markdown-links.yml"><img src="https://github.com/yasan0909/Morrow/actions/workflows/markdown-links.yml/badge.svg" alt="Markdown link checks"></a>
  <a href="https://github.com/yasan0909/Morrow/stargazers"><img src="https://img.shields.io/github/stars/yasan0909/Morrow?style=flat" alt="GitHub stars"></a>
  <a href="https://github.com/yasan0909/Morrow/network/members"><img src="https://img.shields.io/github/forks/yasan0909/Morrow?style=flat" alt="GitHub forks"></a>
  <a href="https://github.com/yasan0909/Morrow/issues"><img src="https://img.shields.io/github/issues/yasan0909/Morrow?style=flat" alt="Open issues"></a>
</p>

<p align="center">
  <a href="languages/fa/README.md">فارسی</a> ·
  <a href="languages/ru/README.md">Русский</a> ·
  <a href="languages/zh/README.md">中文</a>
</p>

# Morrow

**A practical, in-depth reference for learning how to build, maintain and improve software.**

Morrow is an open learning repository for people at every stage: from someone opening Git for the first time to developers who want to make better engineering decisions. It brings together practical guides to Git, GitHub, software engineering, testing, automation, security, troubleshooting, developer tools and open source.

The aim is not to collect short definitions. Each guide should help you understand a concept, decide when it is useful, apply it safely, recognize common failures and continue learning from reliable primary sources.

> **Learn the model. Follow a real workflow. Understand the trade-offs. Practice until you can explain the result.**

## Explore Morrow

| I want to… | Start here |
|---|---|
| Learn Git from the beginning | [Git: concepts, commands and practice](docs/git/README.md) |
| Understand branches, merges and history | [Branching strategies](docs/git/branching-strategies.md) · [Commits and history](docs/git/commits-and-history.md) |
| Work with remotes, forks and rejected pushes | [Remotes and syncing](docs/git/remotes-and-sync.md) |
| Recover from mistakes safely | [Undoing changes](docs/git/undoing.md) |
| Set up a professional GitHub repository | [Repository setup](docs/github/repository-setup.md) |
| Use issues and plan work | [Issues and Projects](docs/github/issues-and-projects.md) |
| Open and review pull requests | [GitHub collaboration](docs/github/README.md) · [Review guide](docs/github/reviewing-pull-requests.md) |
| Automate checks and workflows | [Automation and CI](docs/automation/README.md) |
| Design APIs and test software | [Software engineering](docs/software-engineering/README.md) |
| Improve project security | [Security reference](docs/security/README.md) |
| Diagnose Git, GitHub and CI failures | [Troubleshooting](docs/troubleshooting/README.md) |
| Choose a useful development toolchain | [Developer tools](docs/developer-tools/README.md) |
| Make a thoughtful open-source contribution | [Open source guide](docs/open-source/README.md) |
| Find a technical term | [Glossary](docs/glossary.md) |

## Learning paths

### 01 — Start from zero
1. [Understand the Git model](docs/git/README.md)
2. [Create commits and inspect history](docs/git/commits-and-history.md)
3. [Work with branches](docs/git/branching-strategies.md)
4. [Connect to a remote repository](docs/git/remotes-and-sync.md)
5. [Set up a GitHub repository](docs/github/repository-setup.md)
6. [Open your first pull request](docs/github/README.md)

### 02 — Become a confident collaborator
1. [Choose a branching strategy](docs/git/branching-strategies.md)
2. [Review pull requests effectively](docs/github/reviewing-pull-requests.md)
3. [Organize work with Issues and Projects](docs/github/issues-and-projects.md)
4. [Keep a repository healthy](docs/github/repository-maintenance.md)
5. [Contribute to open source](docs/open-source/README.md)

### 03 — Build reliable software
1. [Think through a software problem](docs/software-engineering/README.md)
2. [Design predictable APIs](docs/software-engineering/api-design.md)
3. [Choose a testing strategy](docs/software-engineering/testing-strategy.md)
4. [Automate repeatable checks](docs/automation/README.md)
5. [Secure the development workflow](docs/security/README.md)
6. [Diagnose failures systematically](docs/troubleshooting/README.md)

## Visual guides

Morrow uses original diagrams when a picture explains a system more clearly than a paragraph.

<p align="center"><img src="assets/git-workflow.svg" width="100%" alt="The four areas of a Git repository and how changes move between them"></p>
<p align="center"><img src="assets/pull-request-lifecycle.svg" width="100%" alt="The pull request lifecycle from task selection through merge"></p>
<p align="center"><img src="assets/ci-pipeline.svg" width="100%" alt="A continuous integration pipeline from event to test result"></p>
<p align="center"><img src="assets/security-boundaries.svg" width="100%" alt="Security boundaries between users, application policy checks and protected data"></p>

## Watch and practice

Videos are optional companions to the written guides. The written material remains the reference; use videos for another explanation and interactive tools to practice.

<p align="center">
  <a href="https://www.youtube.com/watch?v=r8jQ9hVA2qs"><img src="https://img.youtube.com/vi/r8jQ9hVA2qs/hqdefault.jpg" width="48%" alt="Watch GitHub's brief introduction to Git for beginners"></a>
  <a href="https://www.youtube.com/watch?v=BQrohJ3PT7I"><img src="https://img.youtube.com/vi/BQrohJ3PT7I/hqdefault.jpg" width="48%" alt="Watch GitHub for Beginners: How to use GitHub Actions"></a>
</p>

- [GitHub: A brief introduction to Git for beginners](https://www.youtube.com/watch?v=r8jQ9hVA2qs) — official video on Git fundamentals.
- [GitHub for Beginners: How to use GitHub Actions](https://www.youtube.com/watch?v=BQrohJ3PT7I) — official practical introduction to Actions and CI.
- [Learn Git Branching](https://learngitbranching.js.org/) — interactive visual exercises for Git history and branching.
- [GitHub Skills](https://skills.github.com/) — free, task-based learning directly on GitHub.

## What makes a Morrow guide useful?

Guides are developed around the actual task, not a rigid word-count template. Depending on the topic, a complete guide may include:

- **Concept and mental model:** what the tool or feature actually does.
- **When to use it:** practical use cases and when another approach is better.
- **Prerequisites:** what must be in place before following the steps.
- **Step-by-step workflow:** commands or interface actions with context.
- **Examples and expected results:** realistic inputs, outputs and explanations.
- **Failure paths:** common errors, diagnosis and safe recovery.
- **Trade-offs:** limitations, risks and alternatives.
- **Practice:** exercises that help turn reading into usable skill.
- **Further learning:** official references and carefully selected videos.

Not every topic needs every element. A command reference should be quick to scan; a complex workflow deserves a deeper walkthrough.

## Repository map

| Area | Coverage |
|---|---|
| [Git](docs/git/README.md) | Core model, commits, branches, remotes, stash, worktrees, submodules, recovery, tags and releases |
| [GitHub](docs/github/README.md) | Repository setup, issues, projects, pull requests, reviews and maintenance |
| [Automation](docs/automation/README.md) | CI, GitHub Actions, workflow design, permissions, caching and diagnostics |
| [Software engineering](docs/software-engineering/README.md) | Problem framing, design, APIs, testing, reliability and maintainability |
| [Security](docs/security/README.md) | Secrets, least privilege, dependencies, input validation and responsible reporting |
| [Open source](docs/open-source/README.md) | Project selection, contribution workflow, review etiquette and non-code contributions |
| [Developer tools](docs/developer-tools/README.md) | Editors, debugging, testing, API tools and reproducible toolchains |
| [Troubleshooting](docs/troubleshooting/README.md) | Git, authentication, permissions, conflicts, CI and systematic diagnosis |
| [Glossary](docs/glossary.md) | Concise definitions linked to deeper explanations |

## Languages

English is the source edition. Translations are separate Markdown editions so each language can have a clear reading flow.

- [English — source edition](README.md)
- [فارسی — Persian](languages/fa/README.md)
- [Русский — Russian](languages/ru/README.md)
- [中文 — Chinese](languages/zh/README.md)

Translations are expanded progressively. A language index should point to the English source when a full translation is not yet available; it should never imply that an untranslated chapter is complete.

## Quality and accuracy

Morrow aims to be useful, not merely large. Commands and examples are checked against official references where practical. Tool behavior can change between versions, so guides link to primary documentation and identify assumptions when they matter.

If you find an outdated step, broken link or unclear explanation, open an [issue](https://github.com/yasan0909/Morrow/issues) with the page name and a specific suggestion.

## Contribute

Contributions are welcome when they improve correctness, clarity, practical value or accessibility.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing a substantial change.
- Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml) for reproducible problems.
- Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.yml) to explain a real learning need.
- Never include passwords, private keys, access tokens or private customer data in public issues or pull requests.

## Primary references

- [Pro Git book](https://git-scm.com/book/en/v2)
- [Git documentation](https://git-scm.com/docs)
- [GitHub Docs](https://docs.github.com/)
- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions documentation](https://docs.github.com/actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)

---

<p align="center"><strong>Morrow — Learn deeply. Build confidently. Keep improving.</strong></p>
<p align="center"><sub>Open knowledge, practical examples, and a habit of learning continuously.</sub></p>
