"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CATALOG_SORTS, CLUSTER_STATUSES } from "@/lib/domain/catalog";

const STATUS_LABELS: Record<string, string> = { available: "Tersedia", coming_soon: "Segera", sold_out: "Terjual" };
const SORT_LABELS: Record<string, string> = {
  newest: "Terbaru",
  "price-asc": "Harga: rendah → tinggi",
  "price-desc": "Harga: tinggi → rendah",
  name: "Nama A–Z",
};

export function ClusterFilters({
  current,
}: {
  current: { q: string; status: string; minPrice: string; maxPrice: string; sort: string };
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(current.q);
  const [minPrice, setMinPrice] = useState(current.minPrice);
  const [maxPrice, setMaxPrice] = useState(current.maxPrice);

  const apply = (overrides: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    startTransition(() => router.push(`/clusters?${next.toString()}`));
  };

  return (
    <aside className="space-y-6 md:sticky md:top-20">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply({ q });
        }}
        className="flex items-center gap-2"
      >
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari cluster…" aria-label="Cari cluster" className="h-9" />
        <Button type="submit" size="sm" disabled={pending}>
          Cari
        </Button>
      </form>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">Status</h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => apply({ status: null })}
            className={cn("rounded-full border px-3 py-1 text-sm", !current.status ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}
          >
            Semua
          </button>
          {CLUSTER_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => apply({ status: s })}
              className={cn("rounded-full border px-3 py-1 text-sm", current.status === s ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">Harga (Rp)</h3>
        <div className="flex items-center gap-2">
          <Input inputMode="numeric" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ""))} className="h-9" aria-label="Harga minimum" />
          <span className="text-muted">–</span>
          <Input inputMode="numeric" placeholder="Maks" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))} className="h-9" aria-label="Harga maksimum" />
        </div>
        <Button size="sm" variant="secondary" className="mt-2 w-full" onClick={() => apply({ minPrice: minPrice || null, maxPrice: maxPrice || null })}>
          Terapkan harga
        </Button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">Urutkan</h3>
        <select
          value={current.sort}
          onChange={(e) => apply({ sort: e.target.value })}
          aria-label="Urutkan"
          className="h-9 w-full rounded-[var(--radius-md)] border border-border-strong bg-bg px-2 text-sm text-fg focus-visible:border-primary focus-visible:outline-none"
        >
          {CATALOG_SORTS.map((s) => (
            <option key={s} value={s}>
              {SORT_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <Button size="sm" variant="ghost" className="w-full" onClick={() => startTransition(() => router.push("/clusters"))}>
        Reset filter
      </Button>
    </aside>
  );
}
