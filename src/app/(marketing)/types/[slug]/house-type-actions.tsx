"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, GitCompareArrows } from "lucide-react";
import { toggleHouseTypeFavoriteAction } from "@/lib/actions/favorites";
import { compareHref, toggleCompare, parseCompareIds } from "@/lib/domain/compare";
import { cn } from "@/lib/utils";

export function HouseTypeActions({
  houseTypeId,
  initialFav,
  isLoggedIn,
}: {
  houseTypeId: string;
  initialFav: boolean;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [fav, setFav] = useState(initialFav);
  const [pendingFav, startFav] = useTransition();

  const onFav = () => {
    if (!isLoggedIn) {
      router.push("/login?callbackUrl=/clusters");
      return;
    }
    startFav(async () => {
      const res = await toggleHouseTypeFavoriteAction(houseTypeId);
      if (res?.error) toast.error(res.error);
      else {
        setFav((v) => !v);
        toast.success(res?.success ?? "Favorit diperbarui.");
      }
    });
  };

  const onCompare = () => {
    // Read current compare ids from the URL and add this one (max 3).
    const current = parseCompareIds(new URLSearchParams(window.location.search).get("ids") ?? "");
    const next = toggleCompare(current, houseTypeId);
    router.push(compareHref(next));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onFav}
        disabled={pendingFav}
        aria-pressed={fav}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
          fav ? "border-danger/40 bg-danger/10 text-danger" : "border-border-strong text-fg hover:border-accent/50 hover:text-accent-text",
        )}
      >
        <Heart className="h-4 w-4" fill={fav ? "currentColor" : "none"} />
        {fav ? "Tersimpan" : "Favorit"}
      </button>
      <button
        type="button"
        onClick={onCompare}
        className="inline-flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-sm font-medium text-fg hover:border-accent/50 hover:text-accent-text"
      >
        <GitCompareArrows className="h-4 w-4" />
        Bandingkan
      </button>
    </div>
  );
}
