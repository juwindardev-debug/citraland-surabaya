# ADR-0005 — Favorites: exactly-one-target + partial unique indexes

## Status
Accepted (M0).

## Context
A favorite points to **either** a cluster **or** a house type (one target, not both, not neither).
A plain `UNIQUE(user_id, cluster_id, house_type_id)` is unsound with nullable columns (NULLs are
distinct in Postgres, so duplicates slip through) and doesn't express "exactly one target".

## Decision
- **CHECK** `favorites_exactly_one_target`:
  `(cluster_id IS NOT NULL) <> (house_type_id IS NOT NULL)` — XOR (one and only one set).
- **Two partial unique indexes**:
  ```sql
  CREATE UNIQUE INDEX favorites_user_cluster_uq ON favorites (user_id, cluster_id)
    WHERE cluster_id IS NOT NULL;
  CREATE UNIQUE INDEX favorites_user_type_uq ON favorites (user_id, house_type_id)
    WHERE house_type_id IS NOT NULL;
  ```

## Rationale
- XOR CHECK guarantees exactly one target per row.
- Partial uniques guarantee per-user uniqueness **within each target kind** without NULL pitfalls.

## Alternatives
- Single table with a `target_type`+`target_id` polymorphic column — more flexible but loses FK
  integrity; rejected for a small fixed set of target kinds.
- Application-only checks — rejected (not safe under concurrency / not DB-authoritative).

## Consequences
- Two partial indexes; slightly more DDL but correct semantics. Covered by constraint tests.
