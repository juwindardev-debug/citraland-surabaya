"use client";

import { useMemo, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { bookVisitAction } from "@/lib/actions/booking";
import type { ActionResult } from "@/lib/actions/types";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { formatSlotWib, jakartaDateKey, formatJakartaDateLabel } from "@/lib/domain/lead";
import { cn } from "@/lib/utils";

export interface SlotDTO {
  id: string;
  startsAt: string;
  endsAt: string;
  remaining: number;
  locationNote: string | null;
}

export function BookingFlow({ slots }: { slots: SlotDTO[] }) {
  const t = useTranslations("book");
  const router = useRouter();
  const [state, formAction] = useActionState<ActionResult, FormData>(bookVisitAction, undefined);
  const [slotId, setSlotId] = useState<string>(slots.find((s) => s.remaining > 0)?.id ?? "");
  const [idemKey] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));

  // Group slots by Jakarta calendar day for a lightweight calendar strip.
  const days = useMemo(() => {
    const map = new Map<string, { key: string; label: string; slots: SlotDTO[]; available: boolean }>();
    for (const s of slots) {
      const d = new Date(s.startsAt);
      const key = jakartaDateKey(d);
      if (!map.has(key)) map.set(key, { key, label: formatJakartaDateLabel(d), slots: [], available: false });
      const g = map.get(key)!;
      g.slots.push(s);
      if (s.remaining > 0) g.available = true;
    }
    return [...map.values()];
  }, [slots]);

  const firstAvailableDay = days.find((d) => d.available)?.key ?? days[0]?.key ?? "";
  const [day, setDay] = useState<string>(firstAvailableDay);
  const daySlots = days.find((d) => d.key === day)?.slots ?? [];

  // Keep slot selection valid for the chosen day (auto-pick its first available slot).
  const selectDay = (key: string) => {
    setDay(key);
    const g = days.find((d) => d.key === key);
    const firstAvail = g?.slots.find((s) => s.remaining > 0);
    setSlotId(firstAvail ? firstAvail.id : "");
  };

  if (state?.success) {
    const m = state.success.match(/\/booking\/([a-f0-9]+)/i);
    if (m && m[1] && typeof window !== "undefined") router.replace(`/booking/${m[1]}`);
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormMessage error={state?.error} success={state?.success} />
      <input type="hidden" name="slotId" value={slotId} />
      <input type="hidden" name="idempotencyKey" value={idemKey} />

      <div>
        <h2 className="mb-2 font-display text-lg font-semibold text-fg">{t("step1")}</h2>
        {slots.length === 0 ? (
          <p className="text-sm text-muted">{t("noSlots")}</p>
        ) : (
          <div className="space-y-4">
            {/* Calendar day strip */}
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Pilih tanggal kunjungan">
              {days.map((d) => {
                const active = d.key === day;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => selectDay(d.key)}
                    aria-pressed={active}
                    disabled={!d.available}
                    className={cn(
                      "flex shrink-0 flex-col items-center rounded-[var(--radius-md)] border px-3.5 py-2 text-center text-sm transition-colors",
                      !d.available
                        ? "cursor-not-allowed border-border text-muted opacity-50"
                        : active
                          ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                          : "border-border-strong text-fg hover:border-primary/40",
                    )}
                  >
                    <span className="text-[11px] font-medium uppercase tracking-wide">{new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "Asia/Jakarta" }).format(new Date(d.slots[0].startsAt))}</span>
                    <span className="font-display text-lg font-semibold leading-tight">{new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(d.slots[0].startsAt))}</span>
                    <span className="text-[10px]">{new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" }).format(new Date(d.slots[0].startsAt))}</span>
                  </button>
                );
              })}
            </div>

            {/* Time slots for the selected day */}
            <div className="grid gap-2 sm:grid-cols-2">
              {daySlots.map((s) => {
                const full = s.remaining <= 0;
                const active = slotId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={full}
                    onClick={() => setSlotId(s.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-[var(--radius-md)] border px-4 py-3 text-left text-sm transition-all",
                      full
                        ? "cursor-not-allowed border-border text-muted opacity-50"
                        : active
                          ? "border-primary bg-primary/10 ring-1 ring-primary/30 shadow-[var(--shadow-soft)]"
                          : "border-border-strong hover:border-primary/40 hover:bg-surface",
                    )}
                  >
                    <div className={cn("font-medium", active ? "text-primary" : "text-fg")}>{formatSlotWib(new Date(s.startsAt), new Date(s.endsAt))}</div>
                    <div className="text-xs text-muted">
                      {full ? t("full") : t("remaining", { count: s.remaining })}
                      {s.locationNote ? ` · ${s.locationNote}` : ""}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-2 font-display text-lg font-semibold text-fg">{t("step2")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("name")} htmlFor="name"><Input id="name" name="name" required /></Field>
          <Field label={t("phone")} htmlFor="phone"><Input id="phone" name="phone" inputMode="tel" required /></Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t("email")} htmlFor="email"><Input id="email" name="email" type="email" required /></Field>
          <Field label={t("city")} htmlFor="city"><Input id="city" name="city" /></Field>
        </div>
        <div className="mt-4"><Field label={t("note")} htmlFor="message"><Textarea id="message" name="message" /></Field></div>
        <label className="mt-4 flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" name="consentMarketing" className="mt-1 h-4 w-4" />
          {t("consent")}
        </label>
      </div>

      <SubmitButton className="w-full" disabled={!slotId} pendingText="…">{t("submit")}</SubmitButton>
      <p className="text-xs text-muted">{t("footnote")}</p>
    </form>
  );
}
