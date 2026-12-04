"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FacilityExplorerItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  imageUrl: string | null;
  clusterCount: number;
}

/**
 * Facility explorer: category chips + a responsive, image-backed card grid.
 * Client-side filtering keeps it snappy without a round-trip; data is supplied from the
 * server component. All imagery/labels are illustrative/demo.
 */
export function FacilityExplorer({ items, allLabel = "Semua" }: { items: FacilityExplorerItem[]; allLabel?: string }) {
  const categories = useMemo(() => {
    const seen: string[] = [];
    for (const it of items) if (!seen.includes(it.category)) seen.push(it.category);
    return seen;
  }, [items]);
  const [active, setActive] = useState<string>("all");

  const shown = active === "all" ? items : items.filter((i) => i.category === active);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActive("all")}
          aria-pressed={active === "all"}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            active === "all" ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg",
          )}
        >
          {allLabel}
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActive(c)}
            aria-pressed={active === c}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              active === c ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((f) => (
          <Link
            key={f.id}
            href={`/facilities/${f.slug}`}
            className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
              {f.imageUrl ? (
                <Image src={f.imageUrl} alt={f.name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" />
              ) : null}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                {f.category}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-fg">{f.name}</h3>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition group-hover:text-accent-text" aria-hidden />
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{f.description}</p>
              <p className="mt-2 text-xs text-accent-text">{f.clusterCount} cluster terkait</p>
            </div>
          </Link>
        ))}
      </div>

      {shown.length === 0 ? <p className="mt-8 text-sm text-muted">Belum ada fasilitas pada kategori ini.</p> : null}
    </div>
  );
}
