"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateVisitStatusAction } from "@/lib/actions/crm";

export function VisitActions({ visitId, status }: { visitId: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (to: "confirmed" | "completed" | "cancelled") =>
    start(async () => {
      const res = await updateVisitStatusAction(visitId, to);
      if (res?.error) toast.error(res.error);
      else toast.success(res?.success ?? "OK");
      router.refresh();
    });

  return (
    <div className="flex flex-wrap gap-2">
      {status === "scheduled" ? (
        <button type="button" disabled={pending} onClick={() => run("confirmed")} className="rounded-full border border-info/40 px-3 py-1 text-xs text-info hover:bg-info/10">Konfirmasi</button>
      ) : null}
      {(status === "scheduled" || status === "confirmed") ? (
        <button type="button" disabled={pending} onClick={() => run("completed")} className="rounded-full border border-success/40 px-3 py-1 text-xs text-success hover:bg-success/10">Selesai</button>
      ) : null}
      {(status === "scheduled" || status === "confirmed") ? (
        <button type="button" disabled={pending} onClick={() => run("cancelled")} className="rounded-full border border-danger/40 px-3 py-1 text-xs text-danger hover:bg-danger/10">Batalkan</button>
      ) : null}
    </div>
  );
}
