# Software engineering beyond the editor

<p align="center"><img src="../../assets/engineering-lifecycle.svg" alt="Software engineering lifecycle from understanding a problem to learning from operation" width="100%"></p>

Software engineering is the work of turning a need into software that can be understood, tested, operated and changed over time. Writing code is one part of that work. The rest includes problem discovery, design, data, testing, security, collaboration, deployment and learning from real use.

This section is for people starting their first project and for experienced developers who want a more systematic way to make decisions.

## 1. Start with the problem, not the framework

Before choosing a framework or database, clarify:

- Who has the problem?
- What should become possible after the change?
- What constraints matter: cost, latency, privacy, reliability, accessibility or platform?
- How will you know the result works?
- What is explicitly out of scope?
- What assumptions are still unverified?

A short problem statement prevents a technical solution from drifting away from the actual need.

A useful format:

~~~text
For [user or role],
when [situation],
the system should [observable outcome],
because [reason or value].
We will consider it successful when [measurable evidence].
~~~

Avoid describing a solution as if it were the problem. “Add a database” is a proposed implementation; “users need their work to persist across sessions” is the underlying need.

## 2. Turn the problem into observable behavior

Write down the main user journey and its important alternatives. Identify:
- inputs and their sources;
- outputs and side effects;
- permissions and trust boundaries;
- expected failure states;
- data that must remain consistent;
- performance or accessibility expectations.

For example, a file upload feature is not just a button. It may need file type and size validation, progress feedback, retry behavior, storage limits, authorization, malware handling and a clear error state.

Use examples and acceptance criteria so developers and reviewers can agree on what “done” means.

## 3. Design in small steps

A practical sequence:

1. Describe the behavior in plain language.
2. Identify inputs, outputs and failure cases.
3. Sketch the data model and system boundaries.
4. Choose the smallest architecture that meets current needs.
5. Build a thin end-to-end slice.
6. Add tests around important behavior.
7. Observe real use and revise the design.

Avoid designing for imaginary scale before you have evidence. At the same time, do not ignore security, data integrity or accessibility because a project is small.

## 4. Think in boundaries and responsibilities

A maintainable system has clear responsibilities. A module should have a purpose that can be explained, and dependencies between modules should be intentional.

Useful questions:
- Does this component own the data or only display it?
- Which layer validates the input?
- Which layer enforces permission?
- Where are errors translated into user-facing messages?
- Can the component be tested without starting the entire system?
- Does a dependency point in the right direction?

Avoid both extremes: one giant module that owns everything and dozens of tiny abstractions that make simple behavior hard to follow.

## 5. Data modeling and consistency

Before storing data, identify entities, relationships, uniqueness rules and lifecycle.

For each important field, ask:
- Is it required?
- What is its valid range or format?
- Can it change?
- Is it sensitive?
- Who is allowed to read or update it?
- What should happen when the related entity is deleted?

Choose storage based on access patterns and consistency requirements, not popularity. Document migrations and backup expectations. Treat data integrity as a product requirement, not merely a database concern.

## 6. Testing strategy

Tests should answer a real question about behavior. Use unit tests for focused logic, integration tests for boundaries, end-to-end tests for important user journeys and static analysis for issues tools can detect without running the program.

Start with risk, test failure paths as well as successful ones, and keep tests deterministic. Read [Testing strategy](testing-strategy.md) for examples and a practical CI sequence.

## 7. API design

An API is a contract. Predictable resource names, clear status codes, consistent errors, server-side authorization and documented compatibility rules make interfaces easier to use safely.

See [API design](api-design.md) for an HTTP example, validation and authorization, pagination, compatibility and a security checklist.

## 8. Reliability and operational thinking

A feature is not finished when it works once on a developer's machine. Consider:
- what happens when a dependency is unavailable;
- how the system behaves under repeated requests;
- whether operations can safely be retried;
- how failures are logged and diagnosed;
- whether the service can be monitored;
- how a release can be rolled back;
- how data is backed up and restored.

Use timeouts for network calls, make retry behavior explicit and avoid retrying non-idempotent operations blindly. A retry can create duplicate side effects if the system does not protect against it.

## 9. Maintainability is a feature

Readable names, focused modules, clear error handling, documented setup and predictable interfaces reduce the cost of future changes.

Comments should explain intent or non-obvious constraints, not repeat the code line by line. Tests and documentation are part of the design because they show how the system is expected to behave.

## 10. A lightweight design review

Before implementing a medium-sized feature, write a short design note:

~~~markdown
## Problem
What user or system need are we solving?

## Proposed behavior
What should happen in the normal and failure cases?

## Data and interfaces
What inputs, outputs, storage or APIs change?

## Security and privacy
What is trusted, what is sensitive, and who is authorized?

## Alternatives
What simpler options were considered?

## Testing and rollout
How will we verify it and recover if it fails?
~~~

The note should be proportional to the risk. A small documentation fix does not need a formal design document.

## 11. Practice: build a thin vertical slice

Pick one small behavior in a project. Describe its expected inputs and outputs, implement it end to end, add a test for a normal case and an edge case, then ask someone else to review the change.

A thin slice is useful because it exercises the real boundaries: user input, application logic, storage or external services, response handling and tests. It teaches more than starting with a large architecture diagram.

## References

- [Google Engineering Practices](https://google.github.io/eng-practices/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [The Twelve-Factor App](https://12factor.net/)
- [Martin Fowler: Software Architecture](https://martinfowler.com/architecture/)

---
[Back to Morrow home](../../README.md)
