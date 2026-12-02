"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteHouseTypeAction } from "@/lib/actions/admin-catalog";

export function HouseTypeRowActions({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Hapus tipe ini?")) return;
          const res = await deleteHouseTypeAction(id);
          if (res?.error) toast.error(res.error);
          else toast.success(res?.success ?? "Dihapus");
          router.refresh();
        })
      }
      className="rounded-full border border-danger/40 px-3 py-1 text-xs text-danger hover:bg-danger/10"
    >
      Hapus
    </button>
  );
}
