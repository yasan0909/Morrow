# Developer tools: choose tools for the job

A tool should reduce friction or improve confidence. Installing more tools does not automatically make a project better. Choose tools based on the task, the project's language and the team's ability to maintain them.

## The main categories

| Need | Tool category | What to look for |
|---|---|---|
| Edit files | Code editor / IDE | Language support, accessibility, extensions |
| Track changes | Git CLI or graphical client | Clear diffs, branch visibility, safe undo |
| Find defects | Debugger | Breakpoints, variable inspection, stack traces |
| Check style | Formatter | Stable output and shared project config |
| Find suspicious code | Linter / static analyzer | Useful rules, low noise, explainable results |
| Run tests | Test runner | Reliable results, isolation, useful reports |
| Explore APIs | HTTP client | Safe environment and secret handling |
| Automate tasks | Task runner / CI | Reproducible commands and clear failures |

## A practical selection process

1. Write down the task that is currently painful.
2. Check whether the language or framework already provides a standard tool.
3. Compare maintenance activity, documentation, license and platform support.
4. Review the permissions and data handling of extensions or hosted services.
5. Try it on a small, non-critical project.
6. Measure whether it actually improves the workflow.
7. Document team setup so another contributor can reproduce it.

## The command line and graphical tools

The command line is scriptable and works well in automation. A graphical interface can make history, diffs and conflicts easier to inspect. Neither is automatically better; use the interface that helps you understand the operation.

Before accepting a destructive action in any tool, inspect what it will change. A graphical button can discard work just as surely as a terminal command.

## Avoid extension overload

Before installing a new editor extension or command-line utility:
- identify the problem it solves;
- check who maintains it and when it was updated;
- review its permissions and data handling;
- check whether the project already has an equivalent tool;
- remove it if it no longer provides value.

Extensions and actions can execute code. Treat them as software dependencies, not harmless decorations.

## Keep the toolchain reproducible

Document required runtimes and versions. Prefer project-local configuration over undocumented settings on one developer's machine. Commit lockfiles when the ecosystem expects them. Use the same checks locally and in CI where practical.

## Useful starting points

- [Visual Studio Code documentation](https://code.visualstudio.com/docs)
- [Git documentation](https://git-scm.com/doc)
- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions documentation](https://docs.github.com/actions)
