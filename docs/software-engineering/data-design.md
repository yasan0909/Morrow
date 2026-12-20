# Data design: model information before choosing tables

<p align="center"><img src="../../assets/data-model.svg" alt="<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="230" viewBox="0 0 1200 230" role="img" aria-labelledby="t d"><title id="t">Design data around rules and relationships</title><desc id="d">Data design connects domain entities, relationships, constraints and queries into a consistent model.</desc><rect width="1200" height="230" rx="22" fill="#101b2b"/><g font-family="Inter,Segoe UI,Arial,sans-serif"><text x="42" y="42" fill="#7ddbd4" font-size="13" font-weight="700" letter-spacing="3">MORROW FIELD GUIDE</text><text x="42" y="82" fill="#eef5ff" font-size="27" font-weight="750">Design data around rules and relationships</text><rect x="42" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="143" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Domain</text><rect x="274" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="375" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Entities</text><rect x="506" y="108" width="202" height="64" rx="12" fill="#1b3850" stroke="#5fc9c3" stroke-width="1.5"/><text x="607" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Constraints</text><rect x="738" y="108" width="202" height="64" rx="12" fill="#263354" stroke="#8c91e7" stroke-width="1.5"/><text x="839" y="146" text-anchor="middle" fill="#f3f7ff" font-size="16" font-weight="650">Queries</text><g stroke="#7edbd4" stroke-width="2.5" fill="none"><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/><path d="M246 140h24m-8 -7 8 7-8 7"/></g><text x="42" y="204" fill="#a9bfd5" font-size="14">Protect integrity first; optimize measured access patterns without losing a clear source of truth.</text></g></svg>" width="100%"></p>

Data design is the work of deciding what information a system owns, how facts relate, which rules must always hold and how data changes over time. A database schema is one expression of that design, not the design itself.

## 1. Start with real use cases

List the operations the system must support:
- create a record;
- find records by a known identifier;
- list records with filters and pagination;
- update a state;
- preserve an audit trail;
- delete or anonymize information;
- report or aggregate data.

The access patterns matter. A model that is elegant on paper may be inefficient if the application constantly needs expensive joins or scans. Conversely, premature denormalization can make updates inconsistent.

## 2. Identify entities and relationships

An entity represents something the domain needs to track. Examples include a customer, invoice, project or subscription. An attribute describes an entity; a relationship connects entities.

Ask:
- Does this concept have its own identity?
- Can it exist independently?
- Is the relationship one-to-one, one-to-many or many-to-many?
- Is the relationship optional?
- Does the relationship itself have attributes, such as a role or effective date?

For a many-to-many relationship, a join table often represents the association and its own attributes.

## 3. Define keys and constraints

A primary key uniquely identifies a row. A foreign key expresses a relationship and can prevent references to nonexistent rows. Unique constraints protect business invariants such as a unique username or invoice number. Check constraints can restrict valid values.

Do not rely only on application code for rules that the database can enforce safely. Concurrent requests can pass the same application-level check before either writes. A unique constraint provides a final integrity boundary.

Use a surrogate identifier when it simplifies identity and references, but keep meaningful business uniqueness constraints as well.

## 4. Normalize to protect consistency

Normalization reduces duplicated facts and update anomalies. For example, storing a customer's address in every order row makes historical and current address handling ambiguous.

A practical baseline:
- each column should represent one value at the chosen level of the model;
- repeated groups should be represented as related rows;
- facts should be stored in the table that owns them;
- updates to one fact should not require editing many unrelated rows.

Normalization is not a goal to pursue blindly. Reporting, caching and high-volume read patterns may justify derived or denormalized data, provided the source of truth and refresh rules are explicit.

## 5. Design state transitions

For important records, define valid states and transitions. A payment might move from pending to authorized, captured, failed or cancelled. Not every transition should be possible from every state.

Document:
- valid initial state;
- allowed transitions;
- actor permitted to request each transition;
- side effects;
- retry behavior;
- terminal states;
- audit requirements.

Use database constraints, transactions and domain-level checks together where appropriate. A status column without transition rules is not a complete state model.

## 6. Transactions and concurrency

A transaction groups changes that must succeed or fail together. The database's isolation level influences what concurrent transactions can observe.

Be explicit about:
- which operations must be atomic;
- how conflicts are detected;
- whether optimistic or pessimistic locking is appropriate;
- how deadlocks are retried;
- how long transactions may remain open.

Avoid holding a database transaction open while waiting for a slow external API. Persist an intermediate state and coordinate the external operation through a deliberate workflow.

## 7. Index for measured access patterns

An index can speed up reads but adds storage and write overhead. Start with query patterns and inspect query plans before adding indexes.

Consider:
- columns used in selective filters;
- join keys;
- sort and pagination patterns;
- composite index column order;
- index size and write frequency;
- whether a partial or covering index is supported and useful.

An index on every column is not a strategy. It can slow inserts and updates while making maintenance more expensive.

## 8. Migrations should be compatible

A safe schema migration often follows an expand-and-contract sequence:

1. Add a new nullable field or compatible structure.
2. Deploy code that can read old and new representations.
3. Backfill existing rows in bounded batches.
4. Verify data completeness and correctness.
5. Switch writes and reads to the new representation.
6. Remove the old field only after all application versions no longer need it.

For large tables, avoid a migration that locks or rewrites the entire table unexpectedly. Check the database engine's behavior and test with realistic data volume.

A rollback plan must account for data written after the migration. Reverting code does not automatically reverse data changes safely.

## 9. Backups, retention and privacy

Define who can read data, how long it is retained, how deletion works and how backups are protected. A user deletion request may require deletion, anonymization or retention under a documented legal or business rule.

Backups can contain data that has been deleted from the live system. Include backup retention and restoration in the data lifecycle policy. Restrict access and test restore procedures.

## 10. Review checklist

- [ ] Entities and ownership are clear.
- [ ] Relationships and cardinality are documented.
- [ ] Primary, foreign and unique keys protect integrity.
- [ ] State transitions are explicit.
- [ ] Transactions cover the required atomic work.
- [ ] Indexes reflect measured query patterns.
- [ ] Migrations are tested against realistic data.
- [ ] Backups and restoration are verified.
- [ ] Retention and deletion rules are defined.
- [ ] Sensitive fields have appropriate access controls.

## Further reading

- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Use The Index, Luke](https://use-the-index-luke.com/)
- [Database normalization overview](https://en.wikipedia.org/wiki/Database_normalization)
- [Martin Fowler: Evolutionary Database Design](https://martinfowler.com/articles/evodb.html)

---
[Back to Software Engineering](README.md) · [Morrow home](../../README.md)
