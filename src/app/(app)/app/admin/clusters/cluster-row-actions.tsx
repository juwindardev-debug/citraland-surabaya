"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleClusterPublishAction, deleteClusterAction } from "@/lib/actions/admin-catalog";

export function ClusterRowActions({ id, isPublished }: { id: string; isPublished: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await toggleClusterPublishAction(id, !isPublished);
            if (res?.error) toast.error(res.error);
            else toast.success(res?.success ?? "OK");
            router.refresh();
          })
        }
        className="rounded-full border border-border-strong px-3 py-1 text-xs text-fg hover:bg-surface"
      >
        {isPublished ? "Sembunyikan" : "Publikasikan"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            if (!confirm("Hapus cluster ini? Tipe terkait juga terhapus.")) return;
            const res = await deleteClusterAction(id);
            if (res?.error) toast.error(res.error);
            else toast.success(res?.success ?? "Dihapus");
            router.refresh();
          })
        }
        className="rounded-full border border-danger/40 px-3 py-1 text-xs text-danger hover:bg-danger/10"
      >
        Hapus
      </button>
    </div>
  );
}
