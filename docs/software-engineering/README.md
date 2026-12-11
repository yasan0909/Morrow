# Software engineering beyond the editor

Software engineering is the work of turning a need into software that can be understood, tested, operated and changed over time. Writing code is one part of that work.

## Start with the problem

Before choosing a framework or database, clarify:

- Who has the problem?
- What should become possible after the change?
- What constraints matter: cost, latency, privacy, reliability, accessibility or platform?
- How will you know the result works?
- What is explicitly out of scope?

A short problem statement prevents a technical solution from drifting away from the actual need.

## Design in small steps

A practical sequence:

1. Describe the behavior in plain language.
2. Identify inputs, outputs and failure cases.
3. Sketch the data model and boundaries.
4. Choose the smallest architecture that meets current needs.
5. Build a thin end-to-end slice.
6. Add tests around important behavior.
7. Observe real use and revise the design.

Avoid designing for imaginary scale before you have evidence. At the same time, do not ignore security, data integrity or accessibility because a project is small.

## Tests answer different questions

- **Unit tests:** does a small piece of logic behave as expected?
- **Integration tests:** do components work together across a boundary?
- **End-to-end tests:** can a user complete an important workflow?
- **Static analysis:** can tools detect likely defects without running the program?

No single test type proves a system is correct. Choose tests based on risk and keep them reliable.

## Maintainability is a feature

Readable names, focused modules, clear error handling, documented setup and predictable interfaces reduce the cost of future changes. Comments should explain intent or non-obvious constraints, not repeat the code line by line.

## Useful next topics

This section will grow into focused guides on API design, data modeling, testing strategy, architecture trade-offs, observability and release engineering. For now, use the [GitHub workflow guide](../github/README.md), [automation guide](../automation/README.md) and [security guide](../security/README.md) as practical foundations.

## References

- [Google Engineering Practices](https://google.github.io/eng-practices/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [The Twelve-Factor App](https://12factor.net/)
