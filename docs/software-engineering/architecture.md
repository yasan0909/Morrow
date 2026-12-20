# Software architecture: make boundaries and trade-offs explicit

<p align="center"><img src="../../assets/architecture-boundaries.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d">
<title id="t">Architecture is about boundaries</title><desc id="d">A system architecture separates user interfaces, application capabilities, domain rules, data ownership and external systems.</desc>
<rect width="1200" height="230" rx="22" fill="#101b2b"/>
<g font-family="Inter,Segoe UI,Arial,sans-serif">
<text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text>
<text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Architecture is about boundaries</text>
<g><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Users</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Interface</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Domain</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Data + APIs</text></g>
<g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M478 140h24m-8 -7 8 7-8 7"/><path d="M710 140h24m-8 -7 8 7-8 7"/></g>
<text x="42" y="204" fill="#a9bfd5" font-size="14">Make ownership, trust boundaries and failure paths explicit before choosing a framework.</text>
</g></svg>" width="100%"></p>

Architecture is the set of important decisions that shape how a system is divided, how its parts communicate, where data lives and how the system changes over time. It is not a diagram collection or a contest to use the newest pattern.

A useful architecture makes the important qualities of a system achievable: correctness, maintainability, security, performance, reliability, accessibility and cost control.

## 1. Begin with constraints and quality attributes

Before selecting a style, record:
- the users and their important tasks;
- expected traffic and data volume;
- latency and availability expectations;
- privacy, security and regulatory constraints;
- deployment environment and operational skills;
- budget and time constraints;
- likely changes over the next year.

Turn vague goals into observable targets. Fast is not measurable. The 95th percentile of the main read request should remain below a defined target under a specified load is testable, if the team has defined the measurement conditions.

Quality attributes can conflict. Strong consistency may increase latency. High availability can complicate data correctness. A highly flexible plugin system may increase maintenance cost. Architecture is the process of making those trade-offs visible.

## 2. Draw the system boundary

Start with a context diagram: the system, its users and external systems. Then identify the trust boundaries and data flows.

Ask:
- Which system owns each piece of data?
- Which external service can fail independently?
- Where is authentication performed?
- Which components are allowed to access sensitive data?
- What happens when a dependency is slow or unavailable?

Do not begin with dozens of boxes. A diagram should answer a question. If it cannot help a reader understand ownership, dependencies or risk, simplify it.

## 3. Choose a style based on the problem

| Style | Strengths | Costs and risks | Often fits |
|---|---|---|---|
| Modular monolith | One deployment, clear internal modules, simpler transactions | Requires discipline to protect boundaries | Small and medium products, early teams |
| Layered application | Familiar separation of UI, application, domain and data | Can become pass-through layers with weak boundaries | CRUD-heavy systems with stable structure |
| Hexagonal / ports and adapters | Domain logic isolated from external technologies | More abstractions and mapping code | Systems with important business rules or changing integrations |
| Event-driven | Loose temporal coupling and asynchronous work | Harder tracing, ordering and duplicate handling | Background tasks, integrations, high-volume workflows |
| Microservices | Independent deployment and scaling boundaries | Distributed operations, network failure, data ownership complexity | Large domains with teams able to operate services independently |

A monolith is not automatically a poor architecture. A distributed system is not automatically more scalable in practice. Start with the simplest design that can meet current constraints and evolve it when evidence justifies the cost.

## 4. Define module boundaries

A module should own a coherent capability and expose a small interface. Avoid modules that know too much about each other's internal data structures.

Useful boundary questions:
- Does this module own its data or merely display it?
- Can it change internally without requiring many unrelated modules to change?
- Are dependencies pointing in a deliberate direction?
- Are business rules duplicated across multiple modules?
- Does the public interface express the capability rather than implementation details?

A common warning sign is a change to one business rule requiring edits across many unrelated folders. That may indicate unclear ownership or overly coupled modules.

## 5. Separate domain logic from infrastructure

Domain logic expresses rules that matter to the product. Infrastructure handles databases, networks, queues, file systems and external providers.

For example, a subscription service may need to decide whether an account is eligible for renewal. The rule should not be hidden inside a database query or HTTP controller. A clear design can:
1. parse and validate the request;
2. load the relevant domain state;
3. apply the renewal policy;
4. persist the decision;
5. publish an event or return a response.

This separation makes rules easier to test without requiring a live database or network.

## 6. Data ownership and consistency

For each important entity, define:
- the authoritative owner;
- the valid state transitions;
- uniqueness and integrity constraints;
- retention and deletion rules;
- concurrency behavior;
- backup and restore expectations.

If multiple services can independently write the same business fact, conflicts become difficult to resolve. Prefer one clear owner or define an explicit coordination mechanism.

For asynchronous workflows, decide whether eventual consistency is acceptable. If a user sees a delayed update, the interface should communicate that state rather than pretending the operation is complete.

## 7. APIs are contracts

An API contract includes more than route names. It includes:
- request and response schemas;
- authentication and authorization;
- error behavior;
- pagination and filtering;
- rate limits;
- compatibility expectations;
- idempotency where retries are possible;
- observability and versioning policy.

See [API design](api-design.md) for a deeper guide. Avoid exposing internal database shapes as a public contract unless that coupling is intentional and controlled.

## 8. Reliability: design for dependency failure

Assume networks fail, requests time out, services restart and messages may be delivered more than once.

For every external call, decide:
- timeout;
- retry policy;
- retryable error classes;
- maximum attempts and backoff;
- idempotency behavior;
- fallback or graceful degradation;
- alerting and ownership.

Retries can amplify an outage if every client retries immediately. Use bounded exponential backoff with jitter where appropriate, and avoid retrying operations that are not safe to repeat.

A circuit breaker can stop repeated calls to a failing dependency, but it introduces state and tuning. Use it when evidence shows that it improves resilience, not as a decorative pattern.

## 9. Architecture decision records

Record important decisions while the reasoning is fresh. A short ADR can include:

~~~markdown
# ADR-004: Keep billing in the modular monolith

## Status
Accepted

## Context
The product has one small engineering team and requires transactional
consistency between subscription and invoice records.

## Decision
Keep billing in the existing application and define a dedicated
module interface. Revisit extraction if team ownership or scaling
requirements materially change.

## Consequences
- One deployment and transaction boundary.
- Clear module ownership is required.
- Independent billing deployment is not available yet.
~~~

An ADR should capture the context and consequences, not pretend that the chosen option has no disadvantages. Keep old decisions and mark them superseded rather than silently rewriting the past.

## 10. Evolution without a big rewrite

When architecture needs to change:
1. identify a concrete pain or constraint;
2. measure the current behavior;
3. define a narrow target;
4. add tests around existing behavior;
5. introduce the new boundary gradually;
6. migrate one use case at a time;
7. compare operational results;
8. remove the old path only after the new one is proven.

A large rewrite often delays user value and discards hard-won operational knowledge. Prefer incremental replacement unless the current system is genuinely impossible to evolve safely.

## 11. Review checklist

- [ ] System and external boundaries are clear.
- [ ] Data ownership is explicit.
- [ ] Critical business rules have a clear home.
- [ ] Dependencies point in deliberate directions.
- [ ] Failure modes and retries are understood.
- [ ] Security and privacy boundaries are documented.
- [ ] Quality attributes have measurable targets.
- [ ] Important trade-offs are recorded.
- [ ] The design can be changed incrementally.
- [ ] The architecture is no more complex than the problem requires.

## Further reading

- [C4 model](https://c4model.com/)
- [Architecture Decision Records](https://adr.github.io/)
- [Google Cloud Architecture Framework](https://cloud.google.com/architecture/framework)
- [Microsoft Cloud Design Patterns](https://learn.microsoft.com/azure/architecture/patterns/)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
