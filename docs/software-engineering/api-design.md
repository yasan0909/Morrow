# API design: make interfaces predictable, safe and evolvable

An API is a contract between a caller and a service or library. A good API makes valid use straightforward, reports failures clearly and changes in a controlled way. A poor API forces every client to guess how data, errors and permissions work.

This guide uses HTTP examples, but many principles also apply to command-line tools, libraries and internal service interfaces.

## 1. Start with the caller's task

Before choosing endpoints or data structures, write down:
- who calls the interface;
- what the caller is trying to accomplish;
- what information is required;
- what can fail;
- what must remain compatible;
- which operations need authentication or authorization.

Design around the job the caller needs to complete, not around the internal shape of your database.

## 2. Model resources and operations

For a simple task service, a resource-oriented interface might look like this:

| Method | Path | Purpose |
|---|---|---|
| GET | /tasks | List tasks |
| POST | /tasks | Create a task |
| GET | /tasks/{id} | Read one task |
| PATCH | /tasks/{id} | Partially update a task |
| DELETE | /tasks/{id} | Delete a task |

This is a design example, not a universal rule. Some APIs use action-oriented endpoints when that better expresses an operation. Consistency and clarity matter more than forcing every design into one style.

Use plural resource names consistently. Avoid endpoints whose names expose internal database table structure unless that is genuinely the public contract.

## 3. Define request and response shapes

A create request might look like:

~~~json
{
  "title": "Prepare release notes",
  "dueDate": "2026-12-20"
}
~~~

A successful response might include the created resource and its identifier:

~~~json
{
  "id": "task_123",
  "title": "Prepare release notes",
  "dueDate": "2026-12-20",
  "status": "open"
}
~~~

These are illustrative shapes. Document required fields, optional fields, types, formats, limits, defaults and whether unknown fields are rejected or ignored.

Do not expose internal database identifiers or fields unless they are part of the intended API contract.

## 4. Use status codes consistently

Common HTTP responses include:

| Status | Meaning | Typical use |
|---|---|---|
| 200 OK | Request succeeded | Read or update with a response body |
| 201 Created | A resource was created | Successful POST |
| 202 Accepted | Work was accepted for later processing | Asynchronous job |
| 204 No Content | Succeeded without a response body | Successful delete or update |
| 400 Bad Request | Request is malformed or invalid | Invalid syntax or parameters |
| 401 Unauthorized | Authentication is missing or failed | No valid identity |
| 403 Forbidden | Caller is authenticated but not allowed | Permission denied |
| 404 Not Found | Resource or route is unavailable | Missing or intentionally undisclosed resource |
| 409 Conflict | Request conflicts with current state | Duplicate or version conflict |
| 422 Unprocessable Content | Syntax is understood but instructions cannot be processed | Semantic validation failure, depending on API convention |
| 429 Too Many Requests | Rate limit reached | Client must slow down |
| 500 Internal Server Error | Unexpected server failure | Generic server-side error |

Choose a consistent convention and document it. Do not expose stack traces, database credentials or internal secrets in error responses.

## 5. Validate and authorize separately

Validation asks whether input has the expected shape and values. Authorization asks whether this caller may perform this action on this resource.

Both checks matter. Hiding a button in the UI is not authorization; the server must enforce permissions on every protected operation.

A robust request path often looks like:

1. Parse the request safely.
2. Authenticate the caller where required.
3. Validate input and size limits.
4. Load the relevant resource.
5. Check authorization for that resource and action.
6. Apply the operation.
7. Return a documented response.

The exact order can vary to avoid leaking whether a protected resource exists. Make the security policy explicit.

## 6. Design errors for recovery

A useful error response tells the caller:
- what failed;
- which field or condition is involved, when safe;
- whether retrying may help;
- a stable machine-readable error code.

Example:

~~~json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The title is required.",
    "field": "title"
  }
}
~~~

Avoid returning sensitive internal details. Keep error formats consistent across endpoints. Do not make clients parse unstable human-readable sentences to decide what action to take.

## 7. Pagination and filtering

Large collections should not require one enormous response. Document:
- page size limits;
- pagination mechanism;
- sorting behavior;
- filtering syntax;
- whether results can change while the caller pages through them.

Offset pagination is easy to understand but can become inefficient or inconsistent when records are frequently inserted or removed. Cursor pagination can work better for changing collections, but it adds implementation complexity. Choose based on actual access patterns.

Always impose a maximum page size. Do not allow an untrusted client to request an unbounded response.

## 8. Idempotency and safe retries

A request is idempotent when repeating it has the same intended effect as performing it once. GET, PUT and DELETE are defined as idempotent by HTTP semantics, while POST is not generally idempotent.

Network failures can leave a client unsure whether a request succeeded. For operations that create payments, orders or other important side effects, design an explicit idempotency strategy where appropriate. A unique request key can help the server recognize a retry, but it must be scoped, stored and validated carefully.

Do not retry every failure automatically. A validation error will not improve by retrying, and repeated non-idempotent requests may create duplicates.

## 9. Compatibility and versioning

Avoid silently changing the meaning or type of an existing field. Additive changes are often easier for clients to adopt, but even additions can break strict clients. Document deprecations, provide migration time and monitor usage where possible.

Before changing an API, ask:
- Which clients depend on the current behavior?
- Can the change be introduced additively?
- Is a migration period required?
- How will clients discover the new behavior?
- What is the removal date for deprecated behavior?
- How will old clients fail, and is that failure safe?

Versioning can use URL paths, headers or another documented scheme. No strategy is universally correct; consistency and a migration policy are essential.

## 10. Security checklist

- [ ] Authenticate callers where needed.
- [ ] Authorize every protected resource and action.
- [ ] Validate input on the server.
- [ ] Apply size limits and rate limits appropriate to the operation.
- [ ] Avoid leaking secrets or personal data in logs and errors.
- [ ] Use TLS for network traffic.
- [ ] Document data retention and privacy expectations.
- [ ] Consider idempotency for important side effects.
- [ ] Keep API schemas and examples synchronized with implementation.

## 11. Testing an API contract

Test more than a successful request:
- missing required fields;
- invalid formats and types;
- values outside documented limits;
- unauthenticated and unauthorized callers;
- nonexistent resources;
- duplicate requests;
- concurrent updates;
- dependency timeouts;
- pagination boundaries;
- backwards compatibility for supported clients.

Contract tests can verify that the implementation matches a schema or agreed interface. Integration tests should cover the real boundary between the service and its dependencies.

## 12. Practice exercise

Design a small API for bookmarks:

1. List the resources and operations.
2. Write request and response examples.
3. Decide which fields are required.
4. Define error responses for invalid input and missing resources.
5. Specify who may read, create, update and delete a bookmark.
6. Decide how list pagination works.
7. Write tests for one success case and three failure cases.

The design is ready for implementation when another developer can build a compatible client without guessing.

## Video and guided learning

- [Postman: API Lifecycle, Part 1 — Build and Test an API](https://www.postman.com/events/intergalactic/api-lifecycle-part-1-build-and-test-an-api/) — a recorded session covering API design, documentation, OpenAPI and contract testing.
- [Postman Learning Hub](https://www.postman.com/learn/) — free API learning resources with courses, documentation and video playlists.

## References

- [MDN: HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
- [OWASP API Security Project](https://owasp.org/www-project-api-security/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
