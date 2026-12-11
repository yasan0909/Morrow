# API design: make interfaces predictable

An API is a contract between a caller and a service or library. A good API makes valid use straightforward, reports failures clearly and changes in a controlled way.

## Start with the caller's task

Before choosing endpoints or data structures, write down:
- who calls the interface;
- what the caller is trying to accomplish;
- what information is required;
- what can fail;
- what must remain compatible.

Design around the job the caller needs to complete, not around the internal shape of your database.

## Resource-oriented HTTP example

For a simple task service, a resource-oriented interface might look like:

| Method | Path | Purpose |
|---|---|---|
| GET | `/tasks` | List tasks |
| POST | `/tasks` | Create a task |
| GET | `/tasks/{id}` | Read one task |
| PATCH | `/tasks/{id}` | Partially update a task |
| DELETE | `/tasks/{id}` | Delete a task |

This is a design example, not a universal rule. Some APIs use action-oriented endpoints when that better expresses the operation.

## Use status codes consistently

Common HTTP responses include:
- `200 OK`: request succeeded with a response body;
- `201 Created`: a resource was created;
- `204 No Content`: succeeded without a response body;
- `400 Bad Request`: request is malformed or invalid;
- `401 Unauthorized`: valid authentication is missing or failed;
- `403 Forbidden`: caller is authenticated but not allowed;
- `404 Not Found`: resource or route is not available;
- `409 Conflict`: request conflicts with current state;
- `422 Unprocessable Content`: request syntax is understood but its instructions cannot be processed (usage varies by API);
- `429 Too Many Requests`: rate limit reached;
- `500 Internal Server Error`: unexpected server failure.

Choose a consistent convention and document it. Do not expose stack traces, database credentials or internal secrets in error responses.

## Validate and authorize separately

Validation asks whether input has the expected shape and values. Authorization asks whether this caller may perform this action on this resource.

Both checks matter. Hiding a button in the UI is not authorization; the server must enforce permissions on every protected operation.

## Design errors for recovery

A useful error response tells the caller:
- what failed;
- which field or condition is involved, when safe;
- whether retrying may help;
- a stable machine-readable error code.

Avoid returning sensitive internal details. Keep error formats consistent across endpoints.

## Pagination and filtering

Large collections should not require one enormous response. Document:
- page size limits;
- pagination mechanism;
- sorting behavior;
- filtering syntax;
- whether results can change while the caller pages through them.

Cursor pagination can work better than offsets for frequently changing collections, but it adds implementation complexity. Choose based on actual access patterns.

## Compatibility and versioning

Avoid silently changing the meaning or type of an existing field. Additive changes are often easier for clients to adopt, but even additions can break strict clients. Document deprecations, provide migration time and monitor usage where possible.

## Security checklist

- [ ] Authenticate callers where needed.
- [ ] Authorize every protected resource and action.
- [ ] Validate input on the server.
- [ ] Apply rate limits appropriate to the operation.
- [ ] Avoid leaking secrets or personal data in logs and errors.
- [ ] Use TLS for network traffic.
- [ ] Document data retention and privacy expectations.

## References

- [MDN: HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
- [OWASP API Security Project](https://owasp.org/www-project-api-security/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
