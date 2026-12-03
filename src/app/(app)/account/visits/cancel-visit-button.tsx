"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelVisitAction } from "@/lib/actions/booking";

export function CancelVisitButton({ visitId }: { visitId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Batalkan kunjungan ini?")) return;
          const res = await cancelVisitAction(visitId);
          if (res?.error) toast.error(res.error);
          else toast.success(res?.success ?? "Dibatalkan.");
          router.refresh();
        })
      }
      className="rounded-full border border-danger/40 px-3 py-1 text-xs text-danger hover:bg-danger/10 disabled:opacity-50"
    >
      Batalkan
    </button>
  );
}
