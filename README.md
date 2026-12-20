<p align="center">
  <img src="assets/morrow-hero.svg" width="100%" alt="Morrow — Understand the craft. Build with confidence.">
</p>

<p align="center">
  <a href="https://github.com/yasan0909/Morrow/actions/workflows/markdown-links.yml"><img src="https://github.com/yasan0909/Morrow/actions/workflows/markdown-links.yml/badge.svg" alt="Markdown link checks"></a>
  <a href="https://github.com/yasan0909/Morrow"><img src="https://img.shields.io/github/stars/yasan0909/Morrow?style=for-the-badge&logo=github&label=Stars" alt="GitHub stars"></a>
  <a href="https://github.com/yasan0909/Morrow/network/members"><img src="https://img.shields.io/github/forks/yasan0909/Morrow?style=for-the-badge&logo=github&label=Forks" alt="GitHub forks"></a>
  <a href="https://github.com/yasan0909/Morrow/issues"><img src="https://img.shields.io/github/issues/yasan0909/Morrow?style=for-the-badge&logo=github&label=Issues" alt="Open issues"></a>
</p>

<p align="center">
  <a href="languages/fa/README.md"><strong>فارسی</strong></a> &nbsp;·&nbsp;
  <a href="languages/ru/README.md"><strong>Русский</strong></a> &nbsp;·&nbsp;
  <a href="languages/zh/README.md"><strong>中文</strong></a>
</p>

# A reference for the craft of building software

Morrow is an open, practical knowledge base for people who want to understand software development beyond copying commands or following a tutorial once. It connects the foundations—Git, GitHub and command-line workflows—to the wider engineering disciplines that make software dependable: architecture, testing, security, automation, debugging, reliability and collaboration.

It is designed to serve different levels without splitting the subject into isolated worlds:

- **New to development?** Start with plain-language explanations, guided paths and small exercises.
- **Building your first real project?** Learn the workflow from repository setup to review, testing and release.
- **Already developing software?** Use focused references for advanced Git, CI design, architecture trade-offs, supply-chain security and reliability.
- **Working with a team?** Improve review quality, documentation, release discipline and operational handoffs.

Morrow is not a course that ends after a checklist. It is a reference to return to when a concept is unclear, a decision needs evidence or a workflow breaks.

> **Understand the model → apply the workflow → inspect the result → learn the trade-offs.**

---

## Start here

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>01 · Learn the foundations</h3>
      <p>Understand files, commits, branches, remotes and the basic development workflow.</p>
      <p><a href="docs/git/README.md"><strong>Start the Git guide →</strong></a></p>
    </td>
    <td width="33%" valign="top">
      <h3>02 · Work like a team</h3>
      <p>Build a readable repository, manage issues, open pull requests and review changes.</p>
      <p><a href="docs/github/README.md"><strong>Explore GitHub workflows →</strong></a></p>
    </td>
    <td width="33%" valign="top">
      <h3>03 · Build dependable systems</h3>
      <p>Move from writing code to designing, testing, securing and operating software.</p>
      <p><a href="docs/software-engineering/README.md"><strong>Explore engineering →</strong></a></p>
    </td>
  </tr>
</table>

## Explore the knowledge base

### Version control and collaboration

<table>
  <tr>
    <td width="50%" valign="top">
      <h3><a href="docs/git/README.md">Git · Version control</a></h3>
      <p>Learn how Git represents project history and how to work safely with it.</p>
      <ul>
        <li><a href="docs/git/commits-and-history.md">Commits, diffs and history</a></li>
        <li><a href="docs/git/branching-strategies.md">Branching, merge and rebase</a></li>
        <li><a href="docs/git/remotes-and-sync.md">Remotes, forks and synchronization</a></li>
        <li><a href="docs/git/undoing.md">Recovery and undoing changes</a></li>
        <li><a href="docs/git/stash-and-worktrees.md">Stash and worktrees</a></li>
        <li><a href="docs/git/submodules.md">Submodules</a></li>
        <li><a href="docs/git/tags-and-releases.md">Tags and releases</a></li>
        <li><a href="docs/git/internals.md">Internals: objects, refs and packfiles</a></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><a href="docs/github/README.md">GitHub · Collaboration</a></h3>
      <p>Turn a repository into a clear, reviewable and maintainable shared project.</p>
      <ul>
        <li><a href="docs/github/repository-setup.md">Repository setup and README design</a></li>
        <li><a href="docs/github/issues-and-projects.md">Issues and project planning</a></li>
        <li><a href="docs/github/reviewing-pull-requests.md">Pull request review</a></li>
        <li><a href="docs/github/pull-request-checklist.md">Pull request checklist</a></li>
        <li><a href="docs/github/repository-maintenance.md">Repository maintenance</a></li>
      </ul>
    </td>
  </tr>
</table>

### Engineering and delivery

<table>
  <tr>
    <td width="50%" valign="top">
      <h3><a href="docs/software-engineering/README.md">Software engineering</a></h3>
      <p>Make better technical decisions and create software that can evolve.</p>
      <ul>
        <li><a href="docs/software-engineering/architecture.md">Architecture and system boundaries</a></li>
        <li><a href="docs/software-engineering/api-design.md">API design and contracts</a></li>
        <li><a href="docs/software-engineering/testing-strategy.md">Testing strategy</a></li>
        <li><a href="docs/software-engineering/reliability.md">Reliability engineering</a></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><a href="docs/automation/README.md">Automation and CI/CD</a></h3>
      <p>Make important checks repeatable and releases safer to operate.</p>
      <ul>
        <li><a href="docs/automation/workflow-patterns.md">Workflow patterns</a></li>
        <li><a href="docs/automation/advanced-actions.md">Advanced GitHub Actions</a></li>
        <li>Matrix testing, reusable workflows and environments</li>
        <li>Permissions, concurrency and release safety</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><a href="docs/security/README.md">Security and trust</a></h3>
      <p>Build safer defaults into code, dependencies, credentials and workflows.</p>
      <ul>
        <li>Secrets and access control</li>
        <li>Input validation and secure defaults</li>
        <li><a href="docs/security/supply-chain.md">Supply-chain security and provenance</a></li>
        <li>Dependency review and responsible disclosure</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><a href="docs/troubleshooting/README.md">Troubleshooting</a></h3>
      <p>Find causes through evidence instead of changing several things at once.</p>
      <ul>
        <li>Git and repository diagnostics</li>
        <li>Authentication and permission failures</li>
        <li>Merge conflicts and rejected pushes</li>
        <li>CI failures and reproducible bug reports</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><a href="docs/developer-tools/README.md">Developer tools</a></h3>
      <p>Choose an editor, debugger, API client and toolchain for the work at hand.</p>
      <ul>
        <li>Editors and terminal workflows</li>
        <li>Debugging and diagnostics</li>
        <li>API inspection and local environments</li>
        <li>Reproducible project setup</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><a href="docs/open-source/README.md">Open source</a></h3>
      <p>Contribute useful changes and work effectively with maintainers.</p>
      <ul>
        <li>Finding a project and understanding its rules</li>
        <li>Writing reproducible issues</li>
        <li>Making focused pull requests</li>
        <li>Review etiquette and non-code contributions</li>
      </ul>
    </td>
  </tr>
</table>

## Choose a learning path

These paths provide an order when you are unsure where to begin. They are not prerequisites for every topic: use the table of contents when you have a specific task.

### Path A — From zero to a confident Git user

<ol>
  <li><a href="docs/git/README.md">Understand the Git model</a> — working tree, index, commits and remotes.</li>
  <li><a href="docs/git/commits-and-history.md">Create meaningful commits</a> — stage deliberately and inspect history.</li>
  <li><a href="docs/git/branching-strategies.md">Work with branches</a> — merge, rebase and choose a workflow.</li>
  <li><a href="docs/git/remotes-and-sync.md">Connect to a remote</a> — fetch, pull, push and resolve divergence.</li>
  <li><a href="docs/git/undoing.md">Recover safely</a> — understand restore, revert, reset and reflog.</li>
  <li><a href="docs/git/internals.md">Understand the internals</a> — objects, references and the index.</li>
</ol>

### Path B — Build a professional GitHub project

<ol>
  <li><a href="docs/github/repository-setup.md">Set up the repository</a> — purpose, structure, license and README.</li>
  <li><a href="docs/github/issues-and-projects.md">Plan the work</a> — write issues and organize a backlog.</li>
  <li><a href="docs/github/README.md">Collaborate through pull requests</a> — keep changes reviewable.</li>
  <li><a href="docs/github/reviewing-pull-requests.md">Review changes</a> — check behavior, tests, scope and risk.</li>
  <li><a href="docs/automation/README.md">Add CI</a> — automate checks that contributors can reproduce.</li>
  <li><a href="docs/github/repository-maintenance.md">Maintain the repository</a> — labels, policies and stale work.</li>
  <li><a href="docs/github/release-management.md">Manage releases</a> — versioning, tags, notes and release verification.</li>
</ol>

### Path C — Grow from coding to engineering

<ol>
  <li><a href="docs/software-engineering/README.md">Frame the problem</a> — define users, constraints and evidence of success.</li>
  <li><a href="docs/software-engineering/architecture.md">Choose boundaries</a> — understand architecture styles and trade-offs.</li>
  <li><a href="docs/software-engineering/api-design.md">Design contracts</a> — schemas, errors, compatibility and idempotency.</li>
  <li><a href="docs/software-engineering/testing-strategy.md">Build confidence with tests</a> — unit, integration and end-to-end coverage.</li>
  <li><a href="docs/security/README.md">Apply security principles</a> — identity, permissions and safe handling of data.</li>
  <li><a href="docs/software-engineering/reliability.md">Operate reliably</a> — observability, recovery and incident learning.</li>
</ol>

### Path D — Become an effective open-source contributor

<ol>
  <li><a href="docs/open-source/README.md">Choose a healthy project</a> and read its contribution policy.</li>
  <li>Find an issue that has a clear outcome and enough context to reproduce.</li>
  <li>Confirm scope with maintainers before making a large change.</li>
  <li>Make a focused branch and keep the diff small enough to review.</li>
  <li>Run the documented checks and explain what you tested.</li>
  <li>Respond to review feedback with evidence and update the pull request.</li>
</ol>

## Visual learning

Some ideas are easier to understand as a picture. Morrow uses original diagrams to explain workflows and boundaries; they are placed next to the relevant material rather than added as decoration.

<p align="center">
  <img src="assets/git-workflow.svg" width="100%" alt="Git workflow from working tree to staging, local repository and remote">
</p>
<p align="center"><sub>Git's four working areas — <a href="docs/git/README.md">read the Git guide</a></sub></p>

<p align="center">
  <img src="assets/pull-request-lifecycle.svg" width="100%" alt="Pull request lifecycle from task selection to review and merge">
</p>
<p align="center"><sub>How a change moves through review — <a href="docs/github/README.md">read the collaboration guide</a></sub></p>

<p align="center">
  <img src="assets/ci-pipeline.svg" width="100%" alt="Continuous integration pipeline from event through checks to result">
</p>
<p align="center"><sub>How automated checks provide feedback — <a href="docs/automation/README.md">read the automation guide</a></sub></p>

<p align="center">
  <img src="assets/security-boundaries.svg" width="100%" alt="Security boundaries around users, application policy, data and external dependencies">
</p>
<p align="center"><sub>Where trust boundaries matter — <a href="docs/security/README.md">read the security guide</a></sub></p>

## Watch, explore and practise

Videos provide another explanation; interactive tools let you test ideas. Use them alongside the written guide, not instead of it.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://www.youtube.com/watch?v=r8jQ9hVA2qs"><img src="https://img.youtube.com/vi/r8jQ9hVA2qs/hqdefault.jpg" width="100%" alt="GitHub's introduction to Git for beginners"></a>
      <strong>Git for beginners</strong><br>
      <a href="https://www.youtube.com/watch?v=r8jQ9hVA2qs">Watch the introduction</a> · concepts, staging and commits.
    </td>
    <td width="50%" valign="top">
      <a href="https://www.youtube.com/watch?v=BQrohJ3PT7I"><img src="https://img.youtube.com/vi/BQrohJ3PT7I/hqdefault.jpg" width="100%" alt="GitHub for Beginners: using GitHub Actions"></a>
      <strong>GitHub Actions</strong><br>
      <a href="https://www.youtube.com/watch?v=BQrohJ3PT7I">Watch the workflow guide</a> · automation and CI foundations.
    </td>
  </tr>
</table>

| Resource | Best for |
|---|---|
| [Learn Git Branching](https://learngitbranching.js.org/) | Visual, interactive practice with commits, branches and merges |
| [GitHub Skills](https://skills.github.com/) | Guided exercises inside GitHub |
| [Pro Git](https://git-scm.com/book/en/v2) | Detailed Git concepts and internals |
| [GitHub Docs](https://docs.github.com/) | Current platform behavior and configuration |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) | Practical application-security guidance |
| [Google SRE Book](https://sre.google/sre-book/table-of-contents/) | Reliability, monitoring and incident response |

## How to use this reference

**If you are learning:** read the concept section first, follow the example in a disposable project, then complete the exercise. Do not run destructive commands in a repository containing work you care about.

**If you are solving a problem:** open the most relevant chapter, find the scenario or checklist, and verify the assumptions against your tool versions and environment.

**If you are making a design decision:** compare the alternatives and trade-offs. A pattern is not automatically correct because it is popular.

**If you are teaching or mentoring:** use the diagrams and exercises as a starting point, then ask learners to explain the result in their own words.

## What a Morrow guide should contain

There is no artificial word-count target. A short reference page should stay concise; a complex topic should be explored deeply. Depending on the task, a chapter may include:

| Layer | What the reader should gain |
|---|---|
| Mental model | A correct explanation of what is happening underneath |
| Context | When the technique is useful, unsuitable or unnecessary |
| Preparation | Prerequisites, assumptions, permissions and version notes |
| Guided workflow | Steps, commands, interface paths and expected results |
| Real examples | Inputs, outputs, edge cases and why each step matters |
| Failure analysis | Symptoms, likely causes, diagnostics and safe recovery |
| Trade-offs | Alternatives, costs, risks and constraints |
| Practice | Exercises, review questions and small labs |
| Further study | Primary documentation, standards and carefully selected media |

Examples must be reproducible or clearly labelled as illustrative. Screenshots should show the exact interface being discussed and should be updated when the interface changes. Videos should be relevant, accessible and linked to a trustworthy source.

## Repository map

| Directory | Purpose |
|---|---|
| [docs/git](docs/git/README.md) | Git fundamentals, workflows, history, recovery and internals |
| [docs/github](docs/github/README.md) | Repository setup, issues, pull requests, review and maintenance |
| [docs/automation](docs/automation/README.md) | CI, workflow patterns, advanced Actions and release safety |
| [docs/software-engineering](docs/software-engineering/README.md) | Problem framing, architecture, APIs, testing and reliability |
| [docs/security](docs/security/README.md) | Secure development, dependency and supply-chain practices |
| [docs/troubleshooting](docs/troubleshooting/README.md) | Evidence-led diagnosis and recovery |
| [docs/developer-tools](docs/developer-tools/README.md) | Editors, debugging, API tools and development environments |
| [docs/open-source](docs/open-source/README.md) | Contribution, review and maintainer collaboration |
| [languages](languages/README.md) | Separate language editions and translation status |
| [assets](assets) | Original diagrams and Morrow visual identity |

## Languages

English is the source edition. Translations are separate Markdown editions so each language can have a clear reading flow.

- [English — source edition](README.md)
- [فارسی — Persian](languages/fa/README.md)
- [Русский — Russian](languages/ru/README.md)
- [中文 — Simplified Chinese](languages/zh/README.md)

Translations are expanded progressively. A language index should point to the English source when a full translation is not yet available; it should never imply that an untranslated chapter is complete.

## Quality, accuracy and maintenance

Morrow aims to be useful, not merely large. Commands and examples should be checked against official references where practical. Tool behavior can change between versions, so guides should identify assumptions and link to primary documentation.

When a chapter changes, review its internal links, examples, screenshots, version references and related pages. A passing link check confirms that links resolve; it does not prove that the technical explanation is correct. Technical review and reader feedback remain necessary.

If you find an outdated step, broken link or unclear explanation, open an [issue](https://github.com/yasan0909/Morrow/issues) with the page name, context and a specific suggestion.

## Contribute to Morrow

Contributions are welcome when they improve correctness, clarity, practical value or accessibility.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing a substantial change.
- Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml) for reproducible problems.
- Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.yml) to explain a real learning need.
- Review the [Code of Conduct](CODE_OF_CONDUCT.md).
- Never include passwords, private keys, access tokens or private customer data in public issues or pull requests.
- For a suspected security issue, follow [SECURITY.md](SECURITY.md) instead of posting sensitive details publicly.

## Primary references

- [Pro Git book](https://git-scm.com/book/en/v2)
- [Git documentation](https://git-scm.com/docs)
- [GitHub Docs](https://docs.github.com/)
- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions documentation](https://docs.github.com/actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [OpenSSF](https://openssf.org/)
- [Google SRE resources](https://sre.google/)

---

<p align="center"><strong>Morrow — Understand the craft. Build with confidence.</strong></p>
<p align="center"><sub>Open knowledge · Practical examples · Clear trade-offs · Continuous learning</sub></p>
