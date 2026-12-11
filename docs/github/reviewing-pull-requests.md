# Reviewing pull requests: protect behavior and help the author improve it

A pull request review is a focused check that a proposed change is correct, understandable and safe to merge. The goal is to improve the code and protect users, not to judge the author. A good review finds important problems while keeping the discussion respectful and actionable.

## 1. Understand the change before reading every line

Read the PR title and description first:

- What problem is being solved?
- What behavior should change?
- What tests were run?
- What risks or limitations are known?
- Is the change connected to an issue or design discussion?
- Which parts of the project are affected?

If the goal is unclear, ask before spending time reviewing details. A reviewer who does not understand the intended behavior can easily request the wrong change.

## 2. Review in layers

### Layer A: behavior

- Does the change solve the stated problem?
- Are empty, invalid and boundary inputs handled?
- What happens when a network call or dependency fails?
- Does it preserve existing behavior that should not change?
- Are time zones, concurrency or ordering relevant?
- Does the UI communicate loading, success and failure states?

### Layer B: data and security

- Is untrusted input validated at the right boundary?
- Could sensitive data appear in logs or error messages?
- Are permissions and authorization checked server-side?
- Are secrets or private information introduced?
- Does the change expose data to users who should not see it?
- Are dependencies and third-party actions trustworthy and necessary?

### Layer C: maintainability

- Are names and control flow understandable?
- Is the implementation more complex than the problem requires?
- Are errors actionable?
- Is state ownership clear?
- Does documentation need updating?
- Are compatibility assumptions documented?

### Layer D: tests

- Do tests cover the behavior that changed?
- Would the tests fail if the bug returned?
- Are they deterministic and independent of hidden local state?
- Are integration boundaries tested where necessary?
- Do tests cover important failure paths, not only the happy path?

## 3. Read the diff in a deliberate order

A useful review sequence:

1. Read the PR description and linked issue.
2. Look at the changed-file list.
3. Read configuration, dependency and permission changes first.
4. Read the main implementation.
5. Read tests and compare them with the claimed behavior.
6. Check documentation and examples.
7. Run checks or inspect CI results.
8. Re-read the full diff after comments have been addressed.

Configuration and workflow changes can have a large impact even when the code diff is small. A one-line permission change may matter more than dozens of formatting edits.

## 4. Leave comments that help someone act

A strong review comment contains:
1. the specific location or behavior;
2. why it matters;
3. a practical suggestion or question.

Useful example:

> Could this handle an empty response? The API can return an empty list, and this index access would fail. Could we add a test for that case?

Avoid vague comments such as “This is wrong” or personal judgments about the author. If a comment is only a preference, label it as optional and explain the benefit.

### Distinguish severity

- **Blocking:** correctness, security, data loss or a required project rule is at risk.
- **Important:** maintainability or reliability is materially affected.
- **Suggestion:** an improvement that is not required for this PR to merge.
- **Question:** intent or behavior is unclear and needs explanation.

Do not mark every preference as blocking. Overusing blocking comments makes it harder for authors to identify the issues that truly matter.

## 5. Approve, request changes or comment

Use the repository's review policy.

- **Approve:** you are comfortable with the change under that policy.
- **Request changes:** a material issue needs attention before merge.
- **Comment:** you have observations or questions but are not making a merge decision.

An approval does not guarantee that code has no defects. It means the reviewer is comfortable with the change based on the review performed.

If you are not qualified to assess a security, privacy or infrastructure change, say so and request the appropriate reviewer rather than guessing.

## 6. Check tests and automation

Do not rely only on a green badge. Check:
- which workflow ran;
- whether it corresponds to the latest commit;
- whether required jobs were skipped;
- whether the test suite covers the changed behavior;
- whether the workflow has the permissions it needs and no more;
- whether a failure is flaky or points to a real regression.

If a test could not run, ask for a clear explanation and evidence. Do not ask the author to claim it passed when it did not.

## 7. Review screenshots and recordings

Screenshots and short recordings can help when a PR changes user-facing behavior. They should:
- show the relevant state, not unrelated private data;
- be current and captured from the actual implementation;
- include enough context to understand the change;
- avoid tokens, account identifiers and private messages;
- be accompanied by a short description of what changed.

For backend-only changes, a screenshot is often unnecessary. Prefer logs, test output or a concise explanation when those provide better evidence.

## 8. After the author updates the PR

When new commits arrive:
- check whether the earlier blocking concerns were addressed;
- inspect the new diff, not only the changed lines in isolation;
- rerun or verify relevant checks;
- confirm the PR description still matches the final implementation;
- resolve review conversations only when the concern is actually addressed.

A review thread should not be marked resolved merely to make the page look clean.

## 9. Author checklist before requesting review

- [ ] The PR explains why and what changed.
- [ ] The diff contains only related changes.
- [ ] Tests and relevant checks have been run.
- [ ] Known limitations are disclosed.
- [ ] Screenshots or recordings are included only when they clarify a UI change.
- [ ] No secrets or private data are included.
- [ ] Review conversations are resolved or answered.
- [ ] The target branch is correct.
- [ ] The final diff matches the PR description.

## 10. Reviewer checklist

- [ ] I understand the intended behavior.
- [ ] I checked edge cases and failure paths.
- [ ] I considered authorization and sensitive data.
- [ ] I checked configuration and dependency changes.
- [ ] I reviewed tests against the stated outcome.
- [ ] I distinguished blocking issues from suggestions.
- [ ] My comments explain impact and a possible next step.
- [ ] I checked the latest commit and CI result.

## Practice exercise

Use a small PR in a repository you own or a practice repository:

1. Write a clear description of the intended behavior.
2. Add a deliberately missing edge case to a test.
3. Review the diff as if you did not write it.
4. Leave one blocking comment and one optional suggestion only if each is justified.
5. Update the code and test.
6. Re-review the final diff and check that the discussion matches the final state.

## Video and guided practice

- [GitHub Skills](https://skills.github.com/) — practical courses for collaboration and pull requests.
- [GitHub Docs: Reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request) — official review workflow.
- [GitHub for Beginners video series](https://www.youtube.com/@GitHub) — official video learning channel.

## Sources

- [GitHub: About pull request reviews](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews)
- [GitHub: Reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request)
- [Google Engineering Practices: Code Review](https://google.github.io/eng-practices/review/)

---
[Back to GitHub index](README.md) · [Morrow home](../../README.md)
