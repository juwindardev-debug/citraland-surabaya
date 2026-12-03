"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { bookVisitAction } from "@/lib/actions/booking";
import type { ActionResult } from "@/lib/actions/types";
import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { formatSlotWib } from "@/lib/domain/lead";
import { cn } from "@/lib/utils";

export interface SlotDTO {
  id: string;
  startsAt: string;
  endsAt: string;
  remaining: number;
  locationNote: string | null;
}

export function BookingFlow({ slots }: { slots: SlotDTO[] }) {
  const router = useRouter();
  const [state, formAction] = useActionState<ActionResult, FormData>(bookVisitAction, undefined);
  const [slotId, setSlotId] = useState<string>(slots.find((s) => s.remaining > 0)?.id ?? "");
  // One idempotency key per form mount — repeated submits reuse it (safe retries).
  const [idemKey] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));

  // On success, navigate to the manage page using the token echoed in the message.
  if (state?.success) {
    const m = state.success.match(/\/booking\/([a-f0-9]+)/i);
    if (m && m[1]) {
      // client-side redirect once
      if (typeof window !== "undefined") router.replace(`/booking/${m[1]}`);
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormMessage error={state?.error} success={state?.success} />
      <input type="hidden" name="slotId" value={slotId} />
      <input type="hidden" name="idempotencyKey" value={idemKey} />

      <div>
        <h2 className="mb-2 font-display text-lg font-semibold text-fg">1. Pilih jadwal</h2>
        {slots.length === 0 ? (
          <p className="text-sm text-muted">Belum ada slot tersedia.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {slots.map((s) => {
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
                    "rounded-[var(--radius-md)] border px-4 py-3 text-left text-sm transition-colors",
                    full
                      ? "cursor-not-allowed border-border text-muted opacity-50"
                      : active
                        ? "border-primary/60 bg-primary/10"
                        : "border-border-strong hover:border-primary/40",
                  )}
                >
                  <div className="font-medium text-fg">{formatSlotWib(new Date(s.startsAt), new Date(s.endsAt))}</div>
                  <div className="text-xs text-muted">{full ? "Penuh" : `Sisa ${s.remaining} slot`}{s.locationNote ? ` · ${s.locationNote}` : ""}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-2 font-display text-lg font-semibold text-fg">2. Data Anda</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama" htmlFor="name"><Input id="name" name="name" required /></Field>
          <Field label="Telepon" htmlFor="phone"><Input id="phone" name="phone" inputMode="tel" required /></Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required /></Field>
          <Field label="Kota" htmlFor="city"><Input id="city" name="city" /></Field>
        </div>
        <div className="mt-4">
          <Field label="Catatan (opsional)" htmlFor="message"><Textarea id="message" name="message" /></Field>
        </div>
        <label className="mt-4 flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" name="consentMarketing" className="mt-1 h-4 w-4" />
          Saya setuju dihubungi untuk informasi &amp; penawaran (opsional).
        </label>
      </div>

      <SubmitButton className="w-full" disabled={!slotId} pendingText="Memproses…">
        Konfirmasi Kunjungan
      </SubmitButton>
      <p className="text-xs text-muted">
        Data ilustrasi/demo. Anda dapat membatalkan/menjadwalkan ulang via tautan yang diberikan setelah booking.
      </p>
    </form>
  );
}
