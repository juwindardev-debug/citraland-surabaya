"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelVisitAction } from "@/lib/actions/booking";

export function CancelVisitButton({ visitId, label = "Batalkan" }: { visitId: string; label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm(label + "?")) return;
          const res = await cancelVisitAction(visitId);
          if (res?.error) toast.error(res.error);
          else toast.success(res?.success ?? "OK");
          router.refresh();
        })
      }
      className="rounded-full border border-danger/40 px-3 py-1 text-xs text-danger hover:bg-danger/10 disabled:opacity-50"
    >
      {label}
    </button>
  );
}
