"use client";

import { useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/domain/money";

export interface MapCluster {
  id: string;
  slug: string;
  name: string;
  status: string;
  mapX: number | null;
  mapY: number | null;
  priceFromIdr: number;
  typeCount: number;
}

const STATUS_LABEL: Record<string, string> = { available: "Tersedia", coming_soon: "Segera", sold_out: "Terjual" };
const PIN: Record<string, string> = {
  available: "bg-primary",
  coming_soon: "bg-warning",
  sold_out: "bg-danger",
};

export function MasterPlanMap({ clusters }: { clusters: MapCluster[] }) {
  const [active, setActive] = useState<MapCluster | null>(clusters[0] ?? null);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
        {/* Stylized ground plane */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(0deg, oklch(0.94 0.01 150 / 0.6) 1px, transparent 1px), linear-gradient(90deg, oklch(0.94 0.01 150 / 0.6) 1px, transparent 1px)",
            backgroundSize: "8% 8%",
          }}
        />
        {clusters.map((c) => {
          const x = c.mapX ?? 50;
          const y = c.mapY ?? 50;
          const isActive = active?.id === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActive(c)}
              aria-label={`${c.name} — ${STATUS_LABEL[c.status] ?? ""}`}
              aria-pressed={isActive}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className={`block h-4 w-4 rounded-full ring-2 ring-white ${PIN[c.status] ?? PIN.available} ${isActive ? "scale-125" : "group-hover:scale-110"} transition-transform`} />
              <span className="mt-1 block whitespace-nowrap rounded bg-bg/90 px-1.5 py-0.5 text-[10px] font-medium text-fg shadow-sm">
                {c.name}
              </span>
            </button>
          );
        })}
      </div>

      <aside className="h-fit rounded-[var(--radius-lg)] border border-border bg-surface p-5">
        {active ? (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-fg">{active.name}</h2>
              <span className="rounded-full border border-border-strong px-2 py-0.5 text-xs text-muted">{STATUS_LABEL[active.status]}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{active.typeCount} tipe tersedia</p>
            <p className="mt-3 text-sm text-fg">Mulai <span className="font-medium text-accent-text tabular-nums">{formatIDR(active.priceFromIdr)}</span></p>
            <Link href={`/clusters/${active.slug}`} className="mt-4 block rounded-full bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90">
              Lihat Cluster
            </Link>
          </>
        ) : (
          <p className="text-sm text-muted">Pilih cluster pada peta.</p>
        )}

        <div className="mt-5 border-t border-border pt-4">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Daftar Cluster</h3>
          <ul className="space-y-1">
            {clusters.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setActive(c)}
                  className={`flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-sm ${active?.id === c.id ? "bg-primary/10 text-primary" : "text-muted hover:text-fg"}`}
                >
                  <span>{c.name}</span>
                  <span className="text-xs">{STATUS_LABEL[c.status]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
