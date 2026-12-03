import { sql, getTableName, type Column } from "drizzle-orm";

/**
 * Render a column reference as a fully-qualified SQL identifier, e.g. `"clusters"."id"`.
 *
 * Why this exists: inside a raw `sql` template, Drizzle only auto-qualifies a bare
 * `${table.column}` when the surrounding query has a JOIN (multi-table FROM). In a
 * single-table FROM it renders just `"id"`, which — inside a correlated subquery —
 * silently binds to the INNER table's `id` (the classic "0 tipe" bug where every
 * count comes back 0). Writing `${table}.${table.column}` fixes the single-table case
 * but DOUBLE-qualifies in JOIN queries (`"leads"."leads"."id"` → invalid SQL). This
 * helper sidesteps both by emitting a literal, always-correct qualified identifier.
 */
export function qref(column: Column) {
  return sql.raw(`"${getTableName(column.table)}"."${column.name}"`);
}
