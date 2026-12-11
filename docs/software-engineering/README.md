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

## Testing strategy

Tests should answer a real question about behavior. Use unit tests for focused logic, integration tests for boundaries, end-to-end tests for important user journeys and static analysis for issues tools can detect without running the program.

Start with risk, test failure paths as well as successful ones, and keep tests deterministic. Read [Testing strategy](testing-strategy.md) for examples and a practical CI sequence.

## API design

An API is a contract. Predictable resource names, clear status codes, consistent errors, server-side authorization and documented compatibility rules make interfaces easier to use safely.

See [API design](api-design.md) for an HTTP example, validation and authorization, pagination, compatibility and a security checklist.

## Maintainability is a feature

Readable names, focused modules, clear error handling, documented setup and predictable interfaces reduce the cost of future changes. Comments should explain intent or non-obvious constraints, not repeat the code line by line.

## A practical next step

Pick one small behavior in a project. Describe its expected inputs and outputs, implement it, add a test for a normal case and an edge case, then ask someone else to review the change. This teaches more than starting with a large architecture diagram.

## References

- [Google Engineering Practices](https://google.github.io/eng-practices/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [The Twelve-Factor App](https://12factor.net/)
