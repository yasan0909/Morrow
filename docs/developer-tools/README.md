# Developer tools: build a toolchain that removes friction

<p align="center"><img src="../../assets/developer-toolchain.svg" alt="A balanced developer toolchain for editing, version control, debugging, testing and automation" width="100%"></p>

A tool should reduce friction or improve confidence. Installing more tools does not automatically make a project better. Choose tools based on the task, the project's language and the team's ability to maintain them.

This guide focuses on categories and selection criteria rather than a list of fashionable products. Specific tools change; the underlying questions remain useful.

## 1. Start with the problem

Before installing a tool, write down:
- what task is slow, risky or confusing;
- how often the task happens;
- what a better result would look like;
- which operating systems and languages are involved;
- what data or permissions the tool needs;
- how the team will maintain its configuration.

A tool is useful when it improves a measurable part of the workflow. If the problem is unclear, installing another extension usually adds noise rather than solving it.

## 2. The main tool categories

| Need | Tool category | What to look for |
|---|---|---|
| Edit files | Code editor / IDE | Language support, accessibility, extensions |
| Track changes | Git CLI or graphical client | Clear diffs, branch visibility, safe undo |
| Find defects | Debugger | Breakpoints, variable inspection, stack traces |
| Check style | Formatter | Stable output and shared project config |
| Find suspicious code | Linter / static analyzer | Useful rules, low noise, explainable results |
| Run tests | Test runner | Reliable results, isolation, useful reports |
| Explore APIs | HTTP client | Safe environment and secret handling |
| Inspect data | Database client | Read-only mode, safe query handling |
| Automate tasks | Task runner / CI | Reproducible commands and clear failures |
| Understand runtime behavior | Profiler / observability tools | Useful traces, metrics and privacy controls |

## 3. Command line and graphical tools

The command line is scriptable and works well in automation. A graphical interface can make history, diffs and conflicts easier to inspect. Neither is automatically better; use the interface that helps you understand the operation.

Before accepting a destructive action in any tool, inspect what it will change. A graphical button can discard work just as surely as a terminal command.

A practical approach:
- use the CLI when the task needs repeatability or scripting;
- use a GUI when visual comparison makes the state easier to understand;
- learn the underlying operation so you can recognize risky actions in either interface;
- document the team's preferred workflow without pretending alternatives do not exist.

## 4. Choose an editor or IDE

Evaluate an editor using real project tasks:
- Can it navigate the codebase?
- Does it support the language and build system?
- Can it show diffs and Git status clearly?
- Does debugging work reliably?
- Are extensions maintained and appropriately permissioned?
- Can settings be shared without leaking personal information?
- Does it remain usable with keyboard navigation and assistive technology?

A large extension marketplace is not proof of quality. Every extension is software that may execute code or access workspace data.

## 5. Formatters, linters and static analysis

These tools solve different problems:

- A **formatter** rewrites code into a consistent layout.
- A **linter** reports patterns that may be errors or style violations.
- A **type checker** analyzes whether values and operations match declared types.
- A **static analyzer** looks for defects without executing the program.

Use project configuration so contributors get consistent results. Avoid running multiple overlapping tools with conflicting rules. A tool that produces too many irrelevant warnings will eventually be ignored.

## 6. Debuggers and profilers

A debugger helps inspect program state while code runs. Learn to:
- set a breakpoint;
- step over and into a function;
- inspect local variables;
- read the call stack;
- evaluate a condition;
- continue execution;
- distinguish an exception from an ordinary return.

A profiler answers a different question: where is time or memory being spent? Do not optimize based on guesses. Capture a representative workload, measure it and compare after a change.

## 7. API and database tools

An HTTP client can help inspect requests, headers, response codes and payloads. Use a test environment and synthetic data. Never save production credentials in a shared collection or public example.

A database client should make the target environment obvious. Prefer read-only access for exploration. Before running a write or delete query, verify the selected database, inspect the affected rows and use a transaction where the database and operation support it.

## 8. Avoid extension overload

Before installing a new editor extension or command-line utility:
- identify the problem it solves;
- check who maintains it and when it was updated;
- review its permissions and data handling;
- check whether the project already has an equivalent tool;
- try it on a non-critical project;
- remove it if it no longer provides value.

Extensions and actions can execute code. Treat them as software dependencies, not harmless decorations.

## 9. Keep the toolchain reproducible

Document required runtimes and versions. Prefer project-local configuration over undocumented settings on one developer's machine. Commit lockfiles when the ecosystem expects them. Use the same checks locally and in CI where practical.

A newcomer should be able to follow the setup guide and reach the same working state without private instructions. If a tool needs a license, account or paid feature, say so clearly.

## 10. A lightweight tool evaluation

| Criterion | Questions |
|---|---|
| Fit | Does it solve the named problem? |
| Maintenance | Is it actively maintained and documented? |
| Security | What permissions and data access does it need? |
| Compatibility | Does it support the team's platforms and versions? |
| Reproducibility | Can settings be shared and versioned? |
| Cost | Is pricing predictable and sustainable? |
| Exit path | Can the team export data or replace it later? |

Try the tool on a small task and compare the result with the current workflow. Keep it only if the improvement is real.

## Video and guided practice

- [Debugging in Visual Studio Code](https://code.visualstudio.com/docs/introvideos/debugging) — official video walkthrough of breakpoints, variables, the call stack and debug configuration.
- [VS Code introduction videos](https://code.visualstudio.com/docs/getstarted/introvideos) — official short video library for editor workflows.

## 12. Useful starting points

- [Visual Studio Code documentation](https://code.visualstudio.com/docs)
- [Git documentation](https://git-scm.com/doc)
- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions documentation](https://docs.github.com/actions)
- [MDN Web Docs](https://developer.mozilla.org/)

---
[Back to Morrow home](../../README.md)
