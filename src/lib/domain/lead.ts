/**
 * Lead & booking domain helpers (pure, testable, no DB).
 *
 * Lead lifecycle (CRM): new → contacted → visit_scheduled → negotiating → won/lost.
 * Booking integrity is enforced in SQL (see ADR-0003); these helpers cover the
 * transition rules, idempotency canonicalization/hashing, and slot formatting.
 */
import { createHash } from "node:crypto";

export const LEAD_STATUSES = ["new", "contacted", "visit_scheduled", "negotiating", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "Baru",
  contacted: "Dihubungi",
  visit_scheduled: "Kunjungan dijadwalkan",
  negotiating: "Negosiasi",
  won: "Berhasil",
  lost: "Gagal",
};

const TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  new: ["contacted", "lost"],
  contacted: ["visit_scheduled", "negotiating", "lost"],
  visit_scheduled: ["negotiating", "won", "lost"],
  negotiating: ["won", "lost"],
  won: [],
  lost: ["new"], // allow re-opening a lost lead
};

export function nextLeadStatuses(from: LeadStatus): LeadStatus[] {
  return TRANSITIONS[from] ?? [];
}
export function canTransitionLead(from: LeadStatus, to: LeadStatus): boolean {
  return nextLeadStatuses(from).includes(to);
}
export function isLeadStatus(v: string): v is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(v);
}

/** Deterministic canonical JSON (sorted keys) for idempotency payload hashing. */
export function canonicalize(value: unknown): string {
  const norm = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(norm);
    if (v && typeof v === "object") {
      return Object.keys(v as Record<string, unknown>)
        .sort()
        .reduce<Record<string, unknown>>((acc, k) => {
          acc[k] = norm((v as Record<string, unknown>)[k]);
          return acc;
        }, {});
    }
    return v;
  };
  return JSON.stringify(norm(value));
}

/** Hash a canonical payload for idempotency comparison (sha256 hex). */
export function hashPayload(payload: unknown): string {
  return createHash("sha256").update(canonicalize(payload)).digest("hex");
}

/** Format a slot window in Asia/Jakarta (WIB) as e.g. "Sen, 2 Des · 10:00–11:00 WIB". */
export function formatSlotWib(startsAt: Date, endsAt: Date): string {
  const d = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(startsAt);
  const t = (dt: Date) =>
    new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(dt);
  return `${d} · ${t(startsAt)}–${t(endsAt)} WIB`;
}

/** True if the slot starts in the future. */
export function isUpcoming(startsAt: Date, now = new Date()): boolean {
  return startsAt.getTime() > now.getTime();
}

/* ------------------------------ visit status ------------------------------ */
export const VISIT_STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu",
  scheduled: "Terjadwal",
  confirmed: "Terkonfirmasi",
  rescheduled: "Dijadwalkan ulang",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

/**
 * Display label for a visit. A still-active visit that has been moved is shown as
 * "Dijadwalkan ulang" (Rescheduled) via the rescheduledAt marker — keeping the stored
 * status truthful while satisfying the full status vocabulary.
 */
export function visitStatusLabel(status: string, rescheduledAt?: Date | null): string {
  if (status === "scheduled" && rescheduledAt) return VISIT_STATUS_LABELS.rescheduled;
  return VISIT_STATUS_LABELS[status] ?? status;
}

/** True if a visit is currently active (can be cancelled/rescheduled). */
export function isActiveVisitStatus(status: string): boolean {
  return status === "scheduled" || status === "confirmed";
}

/* ------------------------------ Jakarta dates ----------------------------- */
/** YYYY-MM-DD key in Asia/Jakarta (for grouping slots by day). */
export function jakartaDateKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" }).format(d);
}

/** Long, human label for a Jakarta day, e.g. "Sabtu, 6 Desember". */
export function formatJakartaDateLabel(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" }).format(d);
}
