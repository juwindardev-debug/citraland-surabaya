/**
 * Compare helpers (pure). A user may compare up to 3 house types at once.
 * The selection is carried in the URL as `?ids=a,b,c`.
 */
export const MAX_COMPARE = 3;

/** Parse a comma list of ids into a deduped, capped (max 3) array. */
export function parseCompareIds(raw: string | string[] | undefined): string[] {
  const s = Array.isArray(raw) ? raw.join(",") : (raw ?? "");
  const out: string[] = [];
  for (const part of s.split(",")) {
    const id = part.trim();
    if (!id) continue;
    if (!out.includes(id)) out.push(id);
    if (out.length >= MAX_COMPARE) break;
  }
  return out;
}

/** Toggle an id in the current selection, respecting the max. Returns the new list. */
export function toggleCompare(current: string[], id: string): string[] {
  if (current.includes(id)) return current.filter((x) => x !== id);
  if (current.length >= MAX_COMPARE) return current;
  return [...current, id];
}

export function compareHref(ids: string[]): string {
  return `/compare?ids=${ids.slice(0, MAX_COMPARE).join(",")}`;
}

/**
 * True when the given row values are NOT all equal (used to highlight differences).
 * Comparison is done on the trimmed, lower-cased display string so formatting noise
 * (case/spacing) does not create false "differences".
 */
export function rowDiffers(values: (string | number)[]): boolean {
  if (values.length < 2) return false;
  const norm = values.map((v) => String(v).trim().toLowerCase());
  return new Set(norm).size > 1;
}
