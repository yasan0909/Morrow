# Performance engineering: measure, explain and improve

<p align="center"><img src="../../assets/performance-cycle.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d"><title id="t">Performance work follows evidence</title><desc id="d">A performance investigation establishes a baseline, profiles the bottleneck, tests a change and measures again.</desc><rect width="1200" height="230" rx="22" fill="#101b2b"/><g font-family="Inter,Segoe UI,Arial,sans-serif"><text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text><text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Performance work follows evidence</text><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Baseline</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Profile</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Improve</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Measure</text><g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/></g><text x="42" y="204" fill="#a9bfd5" font-size="14">Repeat the same workload and keep correctness checks alongside performance measurements.</text></g></svg>" width="100%"></p>

Performance work begins with a user-visible problem and evidence. A system can be slow because of algorithms, data access, network calls, rendering, resource limits or an inefficient workflow. Changing code before measuring often optimizes the wrong part.

## 1. Define the performance question

Avoid vague statements such as "the app is slow". Record:
- which user action is slow;
- which environment and version are affected;
- whether the issue is constant or intermittent;
- the affected percentage of requests or users;
- expected and observed behavior;
- recent changes that may explain the regression.

Choose a metric that reflects the user experience. For request latency, percentiles such as p50, p95 and p99 reveal tail behavior that an average can hide.

## 2. Establish a baseline

Measure before changing the implementation. Record the workload, dataset size, hardware or runner, software version and measurement method. Without those details, benchmark comparisons are difficult to reproduce.

For web services, useful signals include:
- request latency by route;
- error rate;
- throughput;
- CPU and memory;
- database query duration;
- cache hit ratio;
- queue depth and oldest message age.

For client applications, also consider startup time, interaction responsiveness, rendering work, memory growth and network transfer.

## 3. Find the bottleneck

Use profiling and traces to identify where time is spent. A slow request may be waiting on a database, serial network calls, a lock, disk I/O or expensive computation.

A useful investigation:
1. Reproduce the issue with a defined workload.
2. Capture a profile or trace.
3. Identify the largest cost or repeated work.
4. Form one hypothesis.
5. Change one thing.
6. Repeat the same measurement.
7. Compare correctness and performance.

Do not assume the line that looks complicated is the bottleneck. Measure the actual runtime behavior.

## 4. Improve algorithms before micro-optimizing

An algorithmic improvement can be far more valuable than a small syntax change. If a process repeatedly scans every item for each input, examine whether a map, index or precomputed lookup can reduce repeated work.

Understand the trade-off:
- lower time complexity may require more memory;
- caching may introduce invalidation and staleness;
- batching may reduce network round trips but increase response size;
- concurrency may improve throughput but increase contention.

Choose based on workload and correctness requirements.

## 5. Database performance

Start with the query plan and actual execution statistics. Look for:
- full scans over large tables;
- missing or ineffective indexes;
- N+1 query patterns;
- excessive rows returned;
- sorting large result sets;
- lock waits;
- inefficient pagination.

Do not add an index without understanding write overhead and storage cost. Avoid returning fields the caller does not need. For large collections, use bounded pagination and stable ordering.

## 6. Network and API performance

Network latency often dominates small computations. Reduce unnecessary round trips, set sensible timeouts and avoid serial calls that can safely run concurrently.

Use compression when payload size justifies the CPU cost. Keep response schemas focused. Consider caching for read-heavy data, but define freshness and invalidation rules.

A cache can make a wrong answer faster. Validate cache keys, authorization boundaries and stale-data behavior.

## 7. Front-end performance

For browser applications, inspect:
- bundle size and unused code;
- image dimensions and formats;
- font loading;
- long main-thread tasks;
- repeated rendering;
- layout shifts;
- excessive DOM nodes;
- unnecessary network requests.

Measure real-user experience where possible, not only a local development build. A fast developer machine can hide problems on lower-powered devices or slower networks.

## 8. Load testing responsibly

Load tests should run in an environment you own or are explicitly authorized to test. Never direct stress traffic at third-party services without permission.

Define a realistic workload, ramp-up pattern, duration and stop conditions. Monitor the system and dependencies. A test that overwhelms a shared production environment can affect real users and corrupt data.

## 9. Avoid misleading benchmarks

A benchmark can be distorted by warm-up, caching, compiler optimization, background activity, small sample sizes or unrealistic input. Run repeated trials and report the environment and variance.

Compare the same workload before and after the change. Do not publish a speedup percentage without describing what was measured.

## 10. Performance review checklist

- [ ] The user-visible problem is defined.
- [ ] A reproducible baseline exists.
- [ ] The bottleneck is supported by profiling or measurements.
- [ ] The change improves the target metric.
- [ ] Correctness and edge cases remain covered.
- [ ] Memory, storage and operational costs are considered.
- [ ] Cache freshness and authorization are correct.
- [ ] The result is measured under a realistic workload.
- [ ] The measurement method and limitations are documented.

## Further reading

- [Web.dev performance](https://web.dev/learn/performance/)
- [Chrome DevTools performance reference](https://developer.chrome.com/docs/devtools/performance/)
- [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
- [Google SRE: Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
