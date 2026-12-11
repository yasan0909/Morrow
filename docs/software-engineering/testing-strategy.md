# Testing strategy: choose checks that catch real failures

Tests are useful when they give trustworthy feedback about behavior. A large test suite that is slow, flaky or disconnected from user needs can become noise.

## Start with risk

Ask:
- What would hurt users if it broke?
- Which inputs are unusual or easy to overlook?
- Which components communicate across a boundary?
- Which behavior changes frequently?
- What can be checked cheaply and reliably?

Test important behavior first. Do not chase a coverage percentage as if it proves correctness.

## The main test layers

| Type | Main question | Example |
|---|---|---|
| Unit | Does a small unit behave correctly? | Validate a date parser |
| Integration | Do components work across a boundary? | Save and read a record from a test database |
| End-to-end | Can a user complete a workflow? | Sign in and update a profile |
| Contract | Do two systems agree on an interface? | API response matches its schema |
| Static analysis | Can tools detect likely defects? | Type checking or linting |

These categories overlap in real projects. Use the names that help your team communicate.

## Arrange, act, assert

A clear test often has three parts:
1. Arrange the inputs and starting state.
2. Act by calling the behavior being tested.
3. Assert the observable result.

Example in JavaScript:

```js
import { describe, it, expect } from "vitest";
import { totalWithTax } from "./price.js";

describe("totalWithTax", () => {
  it("adds tax to the subtotal", () => {
    const result = totalWithTax(100, 0.1);
    expect(result).toBe(110);
  });
});
```

This example assumes the project uses Vitest and exports a function with that contract. Adapt the test runner and imports to your actual project.

## Test boundaries and failure paths

Do not test only the happy path. Consider:
- missing or empty input;
- invalid formats;
- maximum and minimum supported values;
- permission denied;
- timeouts and network failures;
- duplicate requests;
- partial failure between multiple steps.

For time-dependent code, inject a clock or use the test framework's controlled time tools. For randomness, use a controllable source where possible.

## Keep tests deterministic

A test should not depend on:
- the developer's local timezone or machine-specific files;
- the order in which unrelated tests happen to run;
- an unstable public service;
- a shared database that another test changes;
- arbitrary sleep durations.

Use isolated test data, controlled clocks and explicit setup/cleanup. If a test is flaky, investigate the cause rather than rerunning it until it passes.

## A practical CI sequence

1. Formatting and linting.
2. Type checking or static analysis.
3. Fast unit tests.
4. Integration tests.
5. End-to-end tests for critical user journeys.

The order may differ by project. Fast, reliable checks should give early feedback; expensive checks can run in a separate job or stage when that makes sense.

## Coverage: useful but limited

Coverage tells you which code executed during a test run. It does not tell you whether assertions were meaningful or whether important scenarios were tested. Use it to find untested areas, then decide what behavior deserves a test.

## References

- [Google Testing Blog](https://testing.googleblog.com/)
- [Martin Fowler: Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
- [Vitest documentation](https://vitest.dev/guide/)
