"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelVisitByTokenAction, rescheduleVisitByTokenAction } from "@/lib/actions/booking-guest";
import { Button } from "@/components/ui/button";
import { formatSlotWib } from "@/lib/domain/lead";
import { cn } from "@/lib/utils";

export function GuestManage({
  token,
  visitId,
  status,
  slots,
}: {
  token: string;
  visitId: string;
  status: string;
  slots: { id: string; startsAt: string; endsAt: string; remaining: number }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [newSlot, setNewSlot] = useState("");

  const active = status === "scheduled" || status === "confirmed";

  const cancel = () =>
    start(async () => {
      const res = await cancelVisitByTokenAction(token, visitId);
      if (res?.error) toast.error(res.error);
      else toast.success(res?.success ?? "Dibatalkan.");
      router.refresh();
    });

  const reschedule = () =>
    start(async () => {
      if (!newSlot) {
        toast.error("Pilih slot baru dulu.");
        return;
      }
      const res = await rescheduleVisitByTokenAction(token, visitId, newSlot);
      if (res?.error) toast.error(res.error);
      else toast.success(res?.success ?? "Dijadwalkan ulang.");
      router.refresh();
    });

  if (!active) {
    return <p className="text-sm text-muted">Kunjungan berstatus <span className="text-fg">{status}</span>. Tidak ada aksi tersedia.</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-2 font-display text-lg font-semibold text-fg">Jadwalkan ulang</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {slots.filter((s) => s.remaining > 0).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setNewSlot(s.id)}
              aria-pressed={newSlot === s.id}
              className={cn("rounded-[var(--radius-md)] border px-4 py-3 text-left text-sm", newSlot === s.id ? "border-primary/60 bg-primary/10" : "border-border-strong hover:border-primary/40")}
            >
              <div className="font-medium text-fg">{formatSlotWib(new Date(s.startsAt), new Date(s.endsAt))}</div>
              <div className="text-xs text-muted">Sisa {s.remaining} slot</div>
            </button>
          ))}
        </div>
        <Button className="mt-3" size="sm" disabled={pending || !newSlot} onClick={reschedule}>
          Simpan jadwal baru
        </Button>
      </div>
      <div className="border-t border-border pt-4">
        <Button variant="danger" size="sm" disabled={pending} onClick={cancel}>
          Batalkan kunjungan
        </Button>
      </div>
    </div>
  );
}
