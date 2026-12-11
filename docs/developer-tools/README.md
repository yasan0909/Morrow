# Developer tools: choose for the work

A tool is useful when it removes friction without creating more maintenance than it saves. The best setup is not the one with the most extensions; it is the one that helps you understand, test and change your project.

## Categories worth knowing

| Category | What it helps with | Examples of what to compare |
|---|---|---|
| Editor / IDE | Editing, navigation and debugging | Language support, accessibility, extensions, performance |
| Terminal | Running tools and scripts | Shell compatibility, history, portability |
| Formatter | Consistent code layout | Language coverage, project configuration |
| Linter | Detecting suspicious patterns | Rule quality, false positives, autofix behavior |
| Test runner | Executing automated tests | Speed, isolation, reporting, ecosystem fit |
| Debugger | Inspecting program execution | Breakpoints, variable inspection, remote debugging |
| Package manager | Installing and resolving dependencies | Lockfiles, reproducibility, security |
| API client | Exploring HTTP APIs | Environment handling, secret storage, export format |

## A practical selection process

1. Write down the task that is currently painful.
2. Check whether the language or framework already provides a standard tool.
3. Compare maintenance activity, documentation, license and platform support.
4. Try it on a small, non-critical project.
5. Measure whether it actually improves the workflow.
6. Document team setup so another contributor can reproduce it.

## Avoid tool sprawl

Before adding a new formatter, linter or task runner, check whether the project already has one. Two tools enforcing different styles can create noisy diffs and wasted review time.

## Keep tools current

Check official release notes and migration guides before upgrading major versions. Pin versions in CI where reproducibility matters, and schedule updates rather than letting development tools become invisible infrastructure.

## Further reading

- [GitHub Skills](https://skills.github.com/)
- [GitHub Actions](https://docs.github.com/actions)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
