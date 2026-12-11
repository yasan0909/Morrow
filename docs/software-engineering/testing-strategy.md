# Testing strategy: choose checks that catch real failures

Tests are useful when they give trustworthy feedback about behavior. A large test suite that is slow, flaky or disconnected from user needs can become noise. A small, focused suite that catches important regressions is often more valuable than a high coverage percentage with weak assertions.

## 1. Start with risk

Ask:
- What would hurt users if it broke?
- Which inputs are unusual or easy to overlook?
- Which components communicate across a boundary?
- Which behavior changes frequently?
- What can be checked cheaply and reliably?
- What data or permission mistakes would be difficult to recover from?

Test important behavior first. Do not chase a coverage percentage as if it proves correctness.

## 2. The main test layers

| Type | Main question | Example |
|---|---|---|
| Unit | Does a small unit behave correctly? | Validate a date parser |
| Integration | Do components work across a boundary? | Save and read a record from a test database |
| End-to-end | Can a user complete a workflow? | Sign in and update a profile |
| Contract | Do two systems agree on an interface? | API response matches its schema |
| Static analysis | Can tools detect likely defects? | Type checking or linting |
| Performance | Does the system meet a defined performance goal? | Response time under a representative load |
| Accessibility | Can people use the interface with supported assistive technology? | Keyboard and screen-reader checks |

These categories overlap in real projects. Use the names that help your team communicate.

## 3. Arrange, act, assert

A clear test often has three parts:
1. Arrange the inputs and starting state.
2. Act by calling the behavior being tested.
3. Assert the observable result.

Example in JavaScript:

~~~js
import { describe, it, expect } from "vitest";
import { totalWithTax } from "./price.js";

describe("totalWithTax", () => {
  it("adds tax to the subtotal", () => {
    const result = totalWithTax(100, 0.1);
    expect(result).toBe(110);
  });
});
~~~

This example assumes the project uses Vitest and exports a function with that contract. Adapt the test runner and imports to your actual project.

A good assertion checks the result that matters to a user or caller. Avoid tests that only confirm an internal helper was called if the real contract is the final behavior.

## 4. Test boundaries and failure paths

Do not test only the happy path. Consider:
- missing or empty input;
- invalid formats;
- maximum and minimum supported values;
- permission denied;
- timeouts and network failures;
- duplicate requests;
- partial failure between multiple steps;
- stale or concurrent updates;
- malformed external responses.

Boundary tests are especially useful for validation logic. If a field accepts values from 1 through 100, test the boundary values and values just outside them.

## 5. Keep tests deterministic

A test should not depend on:
- the developer's local timezone or machine-specific files;
- the order in which unrelated tests happen to run;
- an unstable public service;
- a shared database that another test changes;
- arbitrary sleep durations;
- uncontrolled random values.

Use isolated test data, controlled clocks and explicit setup/cleanup. If a test is flaky, investigate the cause rather than rerunning it until it passes.

For time-dependent code, inject a clock or use the test framework's controlled time tools. For randomness, use a controllable source where possible.

## 6. Use test doubles carefully

Mocks, stubs and fakes can isolate a unit from an external dependency. They can also hide integration problems if they reproduce the dependency incorrectly.

Use a test double when it makes a focused behavior easier to test. Keep integration tests for important boundaries so the real adapter, schema or protocol is still exercised.

Avoid asserting every internal call. Tests coupled to implementation details break during harmless refactoring.

## 7. A practical CI sequence

A common sequence is:

1. Formatting and linting.
2. Type checking or static analysis.
3. Fast unit tests.
4. Integration tests.
5. End-to-end tests for critical user journeys.
6. Build or package validation.

The order may differ by project. Fast, reliable checks should give early feedback; expensive checks can run in a separate job or stage when that makes sense.

## 8. Coverage: useful but limited

Coverage tells you which code executed during a test run. It does not tell you whether assertions were meaningful or whether important scenarios were tested.

Use coverage to find untested areas, then decide what behavior deserves a test. A line can execute without the test checking the correct result. A test can pass while a user-facing workflow remains broken.

## 9. Debug a failing test systematically

When a test fails:
1. Read the assertion and expected/actual values.
2. Confirm whether the failure is reproducible.
3. Run the smallest relevant test.
4. Inspect setup and shared state.
5. Check recent code and dependency changes.
6. Determine whether the test, implementation or environment is wrong.
7. Fix the cause and run the test again.
8. Run the broader suite before merging.

Do not weaken an assertion just to make the suite green. Update a test only when the expected behavior has legitimately changed.

## 10. Avoid common testing anti-patterns

| Anti-pattern | Why it is harmful | Better approach |
|---|---|---|
| Testing private implementation details | Makes refactoring unnecessarily hard | Test observable behavior |
| One enormous end-to-end suite | Slow feedback and difficult diagnosis | Use layers and reserve E2E for key journeys |
| Arbitrary sleeps | Creates flaky tests | Wait for a defined condition |
| Shared mutable test data | Tests interfere with each other | Isolate data and clean up |
| Mocking every dependency | Hides integration defects | Keep tests at real boundaries |
| Chasing coverage alone | Rewards execution, not correctness | Prioritize risk and meaningful assertions |
| Ignoring flaky failures | Makes CI untrustworthy | Find and remove the source of nondeterminism |

## 11. Practice exercise

For a small function that validates a username:
1. Define the accepted format and length.
2. Write a test for a valid value.
3. Write tests for empty and too-short values.
4. Write tests for invalid characters and too-long values.
5. Confirm the test fails when the implementation is deliberately broken.
6. Run the tests repeatedly to check determinism.
7. Add the test command to CI.

The purpose is not to maximize test count. It is to define behavior clearly and make regressions visible.

## References

- [Google Testing Blog](https://testing.googleblog.com/)
- [Martin Fowler: Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
- [Vitest documentation](https://vitest.dev/guide/)
- [Testing Library principles](https://testing-library.com/docs/guiding-principles/)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
