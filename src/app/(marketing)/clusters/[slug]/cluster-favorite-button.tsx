"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { toggleClusterFavoriteAction } from "@/lib/actions/favorites";
import { cn } from "@/lib/utils";

export function ClusterFavoriteButton({ clusterId, initial, isLoggedIn }: { clusterId: string; initial: boolean; isLoggedIn: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (!isLoggedIn) {
      router.push("/login?callbackUrl=/clusters");
      return;
    }
    startTransition(async () => {
      const res = await toggleClusterFavoriteAction(clusterId);
      if (res?.error) toast.error(res.error);
      else {
        setOn((v) => !v);
        toast.success(res?.success ?? "Favorit diperbarui.");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={on}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
        on ? "border-danger/40 bg-danger/10 text-danger" : "border-border-strong text-fg hover:border-accent/50 hover:text-accent-text",
      )}
    >
      <Heart className="h-4 w-4" fill={on ? "currentColor" : "none"} />
      {on ? "Tersimpan" : "Favorit"}
    </button>
  );
}
