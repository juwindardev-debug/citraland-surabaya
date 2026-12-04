"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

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

export interface MapFacility {
  id: string;
  slug: string;
  name: string;
  category: string;
  icon: string | null;
  mapX: number;
  mapY: number;
}

const STATUS_LABEL: Record<string, string> = { available: "Tersedia", coming_soon: "Segera", sold_out: "Terjual" };
const PIN: Record<string, string> = { available: "bg-primary", coming_soon: "bg-warning", sold_out: "bg-danger" };

type Selected = { kind: "cluster"; id: string } | { kind: "facility"; id: string } | null;
type Filter = "all" | "clusters" | "facilities";

/**
 * Interactive township masterplan. A stylised SVG ground plane (roads, green areas,
 * water) sits behind real <button> markers for clusters and facilities. Positions are
 * ILLUSTRATIVE (percentages) — labelled as a conceptual schematic. Interaction works via
 * hover, focus and tap; a plain linked list is always rendered as an accessible fallback.
 */
export function MasterPlanMap({ clusters, facilities }: { clusters: MapCluster[]; facilities: MapFacility[] }) {
  const [selected, setSelected] = useState<Selected>(clusters[0] ? { kind: "cluster", id: clusters[0].id } : null);
  const [filter, setFilter] = useState<Filter>("all");

  const showClusters = filter === "all" || filter === "clusters";
  const showFacilities = filter === "all" || filter === "facilities";

  const activeCluster = useMemo(
    () => (selected?.kind === "cluster" ? clusters.find((c) => c.id === selected.id) ?? null : null),
    [selected, clusters],
  );
  const activeFacility = useMemo(
    () => (selected?.kind === "facility" ? facilities.find((f) => f.id === selected.id) ?? null : null),
    [selected, facilities],
  );

  const isActive = (kind: "cluster" | "facility", id: string) => selected?.kind === kind && selected.id === id;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {/* Map */}
      <div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter peta">
          {([
            ["all", "Semua"],
            ["clusters", "Cluster"],
            ["facilities", "Fasilitas"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                filter === key ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-2"
          role="group"
          aria-label="Peta skematik kawasan"
        >
          {/* Stylised ground plane */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="oklch(0.9 0.01 150 / 0.6)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
            {/* green patches */}
            <circle cx="22" cy="34" r="16" fill="oklch(0.82 0.06 150 / 0.35)" />
            <circle cx="70" cy="64" r="14" fill="oklch(0.82 0.06 150 / 0.30)" />
            <circle cx="50" cy="46" r="10" fill="oklch(0.82 0.06 150 / 0.28)" />
            {/* water feature */}
            <ellipse cx="46" cy="52" rx="7" ry="4" fill="oklch(0.78 0.07 220 / 0.35)" />
            {/* main roads */}
            <path d="M0 56 Q 30 52 50 56 T 100 52" fill="none" stroke="oklch(0.7 0.02 95 / 0.55)" strokeWidth="2.4" />
            <path d="M38 0 Q 42 40 40 100" fill="none" stroke="oklch(0.7 0.02 95 / 0.45)" strokeWidth="1.8" />
          </svg>

          {/* Cluster markers */}
          {showClusters &&
            clusters.map((c) => {
              const x = c.mapX ?? 50;
              const y = c.mapY ?? 50;
              const active = isActive("cluster", c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelected({ kind: "cluster", id: c.id })}
                  onMouseEnter={() => setSelected({ kind: "cluster", id: c.id })}
                  onFocus={() => setSelected({ kind: "cluster", id: c.id })}
                  aria-pressed={active}
                  aria-label={`${c.name} — ${STATUS_LABEL[c.status] ?? ""}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <span
                    className={cn(
                      "block h-4 w-4 rounded-full ring-2 ring-white transition-transform",
                      PIN[c.status] ?? PIN.available,
                      active ? "scale-150 ring-[3px] ring-primary/40" : "group-hover:scale-110 group-focus-visible:scale-125",
                    )}
                  />
                  <span
                    className={cn(
                      "mt-1 block whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium shadow-sm transition-colors",
                      active ? "bg-primary text-primary-foreground" : "bg-bg/90 text-fg",
                    )}
                  >
                    {c.name}
                  </span>
                </button>
              );
            })}

          {/* Facility markers */}
          {showFacilities &&
            facilities.map((f) => {
              const active = isActive("facility", f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelected({ kind: "facility", id: f.id })}
                  onMouseEnter={() => setSelected({ kind: "facility", id: f.id })}
                  onFocus={() => setSelected({ kind: "facility", id: f.id })}
                  aria-pressed={active}
                  aria-label={`Fasilitas ${f.name} — ${f.category}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  style={{ left: `${f.mapX}%`, top: `${f.mapY}%` }}
                >
                  <span
                    className={cn(
                      "grid h-6 w-6 place-items-center rounded-md border border-white/70 bg-accent text-[10px] font-semibold text-accent-foreground shadow transition-transform",
                      active ? "scale-110 ring-2 ring-accent/40" : "group-hover:scale-110 group-focus-visible:scale-110",
                    )}
                    aria-hidden
                  >
                    {f.name.charAt(0)}
                  </span>
                </button>
              );
            })}

          <p className="absolute bottom-2 left-2 rounded bg-bg/80 px-2 py-1 text-[10px] text-muted">
            Peta skematik konseptual — posisi ilustratif, bukan lokasi sebenarnya.
          </p>
        </div>
      </div>

      {/* Preview + fallback list */}
      <aside className="h-fit space-y-4">
        <div className="card-luxe rounded-[var(--radius-lg)] p-5">
          {activeCluster ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-fg">{activeCluster.name}</h2>
                <span className="rounded-full border border-border-strong px-2 py-0.5 text-xs text-muted">{STATUS_LABEL[activeCluster.status]}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{activeCluster.typeCount} tipe tersedia</p>
              <p className="mt-3 text-sm text-fg">Mulai <span className="font-medium text-accent-text tabular-nums">{formatIDR(activeCluster.priceFromIdr)}</span></p>
              <Link href={`/clusters/${activeCluster.slug}`} className="mt-4 block rounded-full bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90">
                Lihat Cluster
              </Link>
            </>
          ) : activeFacility ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-fg">{activeFacility.name}</h2>
                <span className="rounded-full border border-border-strong px-2 py-0.5 text-xs text-muted">{activeFacility.category}</span>
              </div>
              <p className="mt-1 text-sm text-muted">Fasilitas kawasan</p>
              <Link href={`/facilities/${activeFacility.slug}`} className="mt-4 block rounded-full bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90">
                Lihat Fasilitas
              </Link>
            </>
          ) : (
            <p className="text-sm text-muted">Pilih cluster atau fasilitas pada peta.</p>
          )}
        </div>

        {/* Accessible fallback list (always available, keyboard/SR friendly) */}
        <div className="card-luxe rounded-[var(--radius-lg)] p-5">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Daftar Cluster</h3>
          <ul className="space-y-1">
            {clusters.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelected({ kind: "cluster", id: c.id })}
                  className={cn(
                    "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-sm",
                    isActive("cluster", c.id) ? "bg-primary/10 text-primary" : "text-muted hover:text-fg",
                  )}
                >
                  <span>{c.name}</span>
                  <span className="text-xs">{STATUS_LABEL[c.status]}</span>
                </button>
              </li>
            ))}
          </ul>

          {showFacilities && facilities.length > 0 ? (
            <>
              <h3 className="mb-2 mt-4 border-t border-border pt-3 text-xs font-medium uppercase tracking-wide text-muted">Fasilitas</h3>
              <ul className="max-h-48 space-y-0.5 overflow-y-auto">
                {facilities.map((f) => (
                  <li key={f.id}>
                    <Link
                      href={`/facilities/${f.slug}`}
                      className="block rounded-[var(--radius-sm)] px-2 py-1 text-sm text-muted hover:bg-surface-2 hover:text-fg"
                    >
                      {f.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
