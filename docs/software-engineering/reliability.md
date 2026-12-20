# Reliability engineering: keep software useful when things fail

<p align="center"><img src="../../assets/reliability-loop.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d">
<title id="t">Reliability is a feedback loop</title><desc id="d">Reliable systems observe user outcomes, detect problems, mitigate impact, recover and learn.</desc>
<rect width="1200" height="230" rx="22" fill="#101b2b"/>
<g font-family="Inter,Segoe UI,Arial,sans-serif">
<text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text>
<text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Reliability is a feedback loop</text>
<g><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Measure</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Detect</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Mitigate</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Learn</text></g>
<g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M478 140h24m-8 -7 8 7-8 7"/><path d="M710 140h24m-8 -7 8 7-8 7"/></g>
<text x="42" y="204" fill="#a9bfd5" font-size="14">Use user-visible indicators, tested recovery and blameless incident reviews.</text>
</g></svg>" width="100%"></p>

Reliability is not the absence of incidents. It is the ability to deliver the expected service, detect when it is not being delivered, limit the impact of failure and recover within an acceptable time.

This guide introduces practical reliability habits for small applications and growing systems. It does not replace a formal safety case or service-specific risk analysis.

## 1. Define what users depend on

Start with user-visible outcomes, not infrastructure metrics. Examples:
- a user can sign in;
- an order can be placed exactly once from the user's perspective;
- a report can be generated within an agreed time;
- an uploaded file can be retrieved;
- a background job eventually reaches a clear terminal state.

Turn each outcome into a service-level indicator (SLI), such as success rate, latency, freshness or correctness. A service-level objective (SLO) states the target for that indicator over a defined period.

An SLA is a formal commitment to a customer and may have contractual consequences. Do not use SLA, SLO and SLI as interchangeable terms.

## 2. Measure the important signals

A practical baseline includes:
- Latency: how long operations take, including percentiles rather than only averages.
- Traffic: request volume, job throughput or active workload.
- Errors: failed requests and unexpected outcomes.
- Saturation: whether a resource is approaching a limit.
- Freshness: how old the data or last successful update is.
- Queue health: backlog size, oldest message age and processing rate.

Metrics show trends and alert conditions. Logs provide event details. Traces connect work across services. Each has a different purpose; adding more logs does not replace distributed tracing when requests cross many components.

## 3. Use structured logs

A useful event includes a timestamp, severity, service, environment, operation, outcome and correlation identifier. Avoid logging credentials, session tokens, private messages or unnecessary personal data.

Example JSON event:

~~~json
{
  "timestamp": "2026-01-15T10:12:34Z",
  "level": "warn",
  "service": "billing-api",
  "operation": "invoice_lookup",
  "outcome": "timeout",
  "request_id": "example-request-id",
  "duration_ms": 2000
}
~~~

This is an illustrative schema, not a real incident record. Choose field names consistently and document how identifiers are generated and protected.

## 4. Set timeouts deliberately

Every network request should have a timeout appropriate to the operation. Without one, a request may wait much longer than the user or caller can tolerate.

Use separate time budgets for:
- connection establishment;
- request or response;
- total operation;
- background job execution.

A timeout does not prove that the remote operation failed. The server may have completed the action but the response may have been lost. For payments or other state-changing operations, use idempotency keys and a way to query the final operation state before retrying.

## 5. Retry carefully

A retry policy should define:
- which errors are transient;
- maximum attempts;
- delay and jitter;
- total time budget;
- whether the operation is idempotent;
- how retry exhaustion is reported.

Do not retry every failure. Invalid input, permission denial and most validation errors will not become successful after another attempt. Repeated retries can make an overloaded service even less available.

## 6. Graceful degradation

When a non-critical dependency fails, consider whether the main user task can still work. Examples include:
- showing cached read-only data while clearly marking its age;
- disabling a non-essential recommendation panel;
- accepting a task into a durable queue and showing a pending state;
- providing a clear retry action when a safe retry is possible.

Never silently show stale or incomplete data as if it were current. Communicate the degraded state and avoid claiming success before the system has confirmed it.

## 7. Health checks are not all the same

A liveness check answers whether the process should be restarted. A readiness check answers whether it can accept work. A dependency check may report the status of databases or external services.

If liveness fails whenever a database is temporarily unavailable, an orchestrator may repeatedly restart a healthy process and worsen the incident. Keep checks aligned with the action they trigger.

## 8. Backups and restore tests

A backup is useful only if it can be restored. Define:
- recovery point objective (RPO): how much recent data loss is tolerable;
- recovery time objective (RTO): how long recovery may take;
- backup frequency and retention;
- encryption and access controls;
- geographic or account separation;
- restore test schedule.

Test restoration in an isolated environment. Verify application-level correctness, not only that a database process starts.

## 9. Incident response

A simple incident process:
1. Detect and acknowledge the alert.
2. Establish impact and affected users.
3. Assign an incident lead and communication owner.
4. Mitigate the immediate impact.
5. Preserve evidence and record decisions.
6. Verify recovery with user-facing signals.
7. Write a blameless review focused on system conditions.
8. Track corrective work to completion.

A post-incident review should explain what happened, how it was detected, why safeguards did not prevent or limit it, what worked and which improvements will reduce recurrence.

## 10. Change safety

Reliability improves when changes are observable and reversible:
- use small deployments;
- separate build from deployment;
- use feature flags with an owner and removal date;
- run migrations with compatibility in mind;
- use canary or staged rollout when appropriate;
- define rollback and forward-fix criteria;
- verify the service after release.

Rollback is not always safe, especially after an irreversible data migration. Plan database compatibility and recovery before deployment.

## 11. Reliability review

- [ ] Critical user journeys are identified.
- [ ] SLIs and SLOs reflect user outcomes.
- [ ] Alerts are actionable and owned.
- [ ] Logs are structured and avoid sensitive data.
- [ ] Network calls have bounded timeouts.
- [ ] Retries are limited and safe.
- [ ] Background queues expose backlog and age.
- [ ] Backups are encrypted and restore-tested.
- [ ] Deployments have verification and recovery plans.
- [ ] Incidents lead to tracked system improvements.

## Further reading

- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [Google SRE Workbook](https://sre.google/workbook/table-of-contents/)
- [OpenTelemetry documentation](https://opentelemetry.io/docs/)
- [NIST contingency planning guidance](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
