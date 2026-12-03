"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CATALOG_SORTS, CLUSTER_STATUSES } from "@/lib/domain/catalog";

export function ClusterFilters({ current }: { current: { q: string; status: string; minPrice: string; maxPrice: string; sort: string } }) {
  const t = useTranslations("clusters");
  const tc = useTranslations("common");
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(current.q);
  const [minPrice, setMinPrice] = useState(current.minPrice);
  const [maxPrice, setMaxPrice] = useState(current.maxPrice);

  const STATUS_LABELS: Record<string, string> = { available: t("statusAvailable"), coming_soon: t("statusComingSoon"), sold_out: t("statusSoldOut") };
  const SORT_LABELS: Record<string, string> = { newest: t("sortNewest"), "price-asc": t("sortPriceAsc"), "price-desc": t("sortPriceDesc"), name: t("sortName") };

  const apply = (overrides: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    start(() => router.push(`/clusters?${next.toString()}`));
  };

  return (
    <aside className="card-luxe space-y-6 rounded-[var(--radius-lg)] p-5 md:sticky md:top-20">
      <form onSubmit={(e) => { e.preventDefault(); apply({ q }); }} className="flex items-center gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchPlaceholder")} className="h-9" />
        <Button type="submit" size="sm" disabled={pending}>{tc("search")}</Button>
      </form>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">{tc("status")}</h3>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => apply({ status: null })} className={cn("rounded-full border px-3 py-1 text-sm", !current.status ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}>{t("statusAll")}</button>
          {CLUSTER_STATUSES.map((s) => (
            <button key={s} type="button" onClick={() => apply({ status: s })} className={cn("rounded-full border px-3 py-1 text-sm", current.status === s ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}>{STATUS_LABELS[s]}</button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">{t("priceLabel")}</h3>
        <div className="flex items-center gap-2">
          <Input inputMode="numeric" placeholder={t("min")} value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ""))} className="h-9" aria-label={t("min")} />
          <span className="text-muted">–</span>
          <Input inputMode="numeric" placeholder={t("max")} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))} className="h-9" aria-label={t("max")} />
        </div>
        <Button size="sm" variant="secondary" className="mt-2 w-full" onClick={() => apply({ minPrice: minPrice || null, maxPrice: maxPrice || null })}>{tc("apply")}</Button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-fg">{t("sortLabel")}</h3>
        <select value={current.sort} onChange={(e) => apply({ sort: e.target.value })} aria-label={t("sortLabel")} className="h-9 w-full rounded-[var(--radius-md)] border border-border-strong bg-bg px-2 text-sm text-fg focus-visible:border-primary focus-visible:outline-none">
          {CATALOG_SORTS.map((s) => (<option key={s} value={s}>{SORT_LABELS[s]}</option>))}
        </select>
      </div>

      <Button size="sm" variant="ghost" className="w-full" onClick={() => start(() => router.push("/clusters"))}>{tc("reset")}</Button>
    </aside>
  );
}
