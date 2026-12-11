# Reviewing pull requests

A review is a focused check that a proposed change is correct, understandable and safe to merge. The goal is to improve the code and protect users, not to judge the author.

## Before opening the diff

Read the pull request description:
- What problem is being solved?
- What behavior should change?
- What tests were run?
- What risks or limitations are known?
- Is the change connected to an issue or design discussion?

If the goal is unclear, ask before spending time reviewing details.

## Review in layers

### 1. Behavior
- Does the change actually solve the stated problem?
- Are empty, invalid and boundary inputs handled?
- What happens when a network call or dependency fails?
- Does it preserve existing behavior that should not change?

### 2. Data and security
- Is untrusted input validated at the right boundary?
- Could sensitive data appear in logs or error messages?
- Are permissions and authorization checked server-side?
- Are secrets or private information introduced?

### 3. Maintainability
- Are names and control flow understandable?
- Is the implementation more complex than the problem requires?
- Are errors actionable?
- Does documentation need updating?

### 4. Tests
- Do tests cover the behavior that changed?
- Would the tests fail if the bug returned?
- Are they deterministic and independent of hidden local state?
- Are integration boundaries tested where necessary?

## Leave useful comments

A strong review comment contains:
1. the specific location or behavior;
2. why it matters;
3. a practical suggestion or question.

Prefer: “Could this handle an empty response? The API can return an empty list, and this index access would fail.”

Avoid comments about personal style unless the project has a documented convention. Mark a comment as blocking only when it must be addressed before merge.

## Approve, request changes or comment

Use the repository's review policy. An approval means you are comfortable with the change under that policy; it does not mean you guarantee the code has no defects. Request changes when a material issue needs attention. Use a comment-only review when you have observations but are not making a merge decision.

## Author checklist before requesting review

- [ ] The PR explains why and what changed.
- [ ] The diff contains only related changes.
- [ ] Tests and relevant checks have been run.
- [ ] Known limitations are disclosed.
- [ ] Screenshots or recordings are included only when they clarify a UI change.
- [ ] No secrets or private data are included.
- [ ] Review conversations are resolved or answered.

## References

- [GitHub: About pull request reviews](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews)
- [GitHub: Reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request)
