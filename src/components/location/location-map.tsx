"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { cn } from "@/lib/utils";
import { POIS, TOWNSHIP, POI_CATEGORY_LABEL, type PoiCategory } from "@/lib/domain/location";

// Coloured circular marker with a category initial — avoids Leaflet's default icon
// assets (which need bundler gymnastics) and keeps markers crisp and on-brand.
function makeIcon(letter: string, color: string) {
  return L.divIcon({
    className: "",
    html: `<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:9999px;background:${color};color:#fff;font:600 11px/1 ui-sans-serif,system-ui;box-shadow:0 1px 4px rgba(0,0,0,.35);border:2px solid #fff">${letter}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

const CATEGORY_COLOR: Record<PoiCategory, string> = {
  education: "#2563eb",
  health: "#dc2626",
  retail: "#b45309",
  transport: "#475569",
  leisure: "#15803d",
};

export function LocationMap() {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<PoiCategory | "all">("all");

  const categories = useMemo(() => Object.keys(POI_CATEGORY_LABEL) as PoiCategory[], []);

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, { scrollWheelZoom: false }).setView([TOWNSHIP.lat, TOWNSHIP.lng], 13);
    mapRef.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    setReady(true);
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // (Re)draw markers whenever the category filter changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const layer = L.layerGroup().addTo(map);

    // Township marker
    L.marker([TOWNSHIP.lat, TOWNSHIP.lng], { icon: makeIcon("C", "#14532d"), title: TOWNSHIP.name })
      .addTo(layer)
      .bindPopup(`<strong>${TOWNSHIP.name}</strong><br/>Posisi ilustratif`);

    for (const poi of POIS) {
      if (active !== "all" && poi.category !== active) continue;
      L.marker([poi.lat, poi.lng], { icon: makeIcon(poi.name.charAt(0), CATEGORY_COLOR[poi.category]), title: poi.name })
        .addTo(layer)
        .bindPopup(`<strong>${poi.name}</strong><br/>${POI_CATEGORY_LABEL[poi.category]} · ${poi.distanceNote}`);
    }

    return () => {
      layer.remove();
    };
  }, [active, ready]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter kategori lokasi">
        <button
          type="button"
          onClick={() => setActive("all")}
          aria-pressed={active === "all"}
          className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", active === "all" ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}
        >
          Semua
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActive(c)}
            aria-pressed={active === c}
            className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", active === c ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg")}
          >
            {POI_CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div
        ref={mapEl}
        role="application"
        aria-label="Peta lokasi (OpenStreetMap)"
        className="aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-2"
      />
      <p className="mt-2 text-xs text-muted">
        Peta © OpenStreetMap. Penanda & waktu tempuh bersifat <strong>ilustrasi/demo</strong> — bukan lokasi sebenarnya.
      </p>
    </div>
  );
}
