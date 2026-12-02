/**
 * Lightweight in-memory sliding-window rate limiter (best-effort).
 * Serverless note: per-instance guard (not distributed) — blunts credential-stuffing bursts
 * on a warm instance. Pure `decide()` is unit-tested; `rateLimit()` wires it to a Map.
 */
export interface RateState {
  hits: number[];
}
export interface RateDecision {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function decide(state: RateState | undefined, limit: number, windowMs: number, now: number): RateDecision {
  const hits = (state?.hits ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    const oldest = Math.min(...hits);
    return { ok: false, remaining: 0, retryAfterMs: Math.max(0, windowMs - (now - oldest)) };
  }
  return { ok: true, remaining: limit - hits.length - 1, retryAfterMs: 0 };
}

const store = new Map<string, RateState>();

export function rateLimit(key: string, limit = 5, windowMs = 60_000): RateDecision {
  const now = Date.now();
  const state = store.get(key);
  const decision = decide(state, limit, windowMs, now);
  if (decision.ok) {
    const hits = (state?.hits ?? []).filter((t) => now - t < windowMs);
    hits.push(now);
    store.set(key, { hits });
    if (store.size > 5000) {
      for (const [k, v] of store) if (v.hits.every((t) => now - t >= windowMs)) store.delete(k);
    }
  }
  return decision;
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}
