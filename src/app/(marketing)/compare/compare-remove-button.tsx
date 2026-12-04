"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { compareHref } from "@/lib/domain/compare";

/** Removes one type from the comparison by navigating to the remaining ids. */
export function CompareRemoveButton({ allIds, removeId, label }: { allIds: string[]; removeId: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const remaining = allIds.filter((id) => id !== removeId);

  return (
    <button
      type="button"
      aria-label={`Hapus ${label} dari perbandingan`}
      disabled={pending}
      onClick={() => start(() => router.push(remaining.length ? compareHref(remaining) : "/compare"))}
      className="inline-flex items-center gap-1 rounded-full border border-border-strong px-2 py-1 text-[11px] text-muted transition hover:border-danger/40 hover:text-danger disabled:opacity-50"
    >
      <X className="h-3.5 w-3.5" aria-hidden /> Hapus
    </button>
  );
}
