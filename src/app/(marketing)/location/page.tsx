import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listMasterPlanClusters } from "@/lib/services/catalog";
import { LocationMap } from "@/components/location/location-map";
import { POIS, POI_CATEGORY_LABEL, TRAVEL_TIMES, MAIN_ACCESS, type PoiCategory } from "@/lib/domain/location";

export const metadata = { title: "Lokasi" };

export default async function LocationPage() {
  const clusters = await listMasterPlanClusters();
  const byCategory = (Object.keys(POI_CATEGORY_LABEL) as PoiCategory[]).map((c) => ({
    category: c,
    label: POI_CATEGORY_LABEL[c],
    items: POIS.filter((p) => p.category === c),
  }));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="eyebrow">Konektivitas</span>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">Lokasi &amp; Konektivitas</h1>
          <p className="mt-2 text-muted">
            Kawasan township di Surabaya Barat, terhubung jalur lingkar luar &amp; radial road. Peta, penanda, dan waktu
            tempuh bersifat ilustrasi/demo.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <LocationMap />

          <aside className="h-fit space-y-5">
            <div className="card-luxe rounded-[var(--radius-lg)] p-5">
              <h2 className="font-display text-lg font-semibold text-fg">Waktu Tempuh (ilustrasi)</h2>
              <dl className="mt-3 space-y-2 text-sm">
                {TRAVEL_TIMES.map((t) => (
                  <div key={t.label} className="flex justify-between border-b border-border/60 pb-1 last:border-0">
                    <dt className="text-muted">{t.label}</dt>
                    <dd className="text-fg">{t.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card-luxe rounded-[var(--radius-lg)] p-5">
              <h2 className="font-display text-lg font-semibold text-fg">Akses Utama</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-muted">
                {MAIN_ACCESS.map((a) => (
                  <li key={a} className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{a}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Accessible POI list (fallback / no-map) */}
        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-fg">Di sekitar kawasan</h2>
          <p className="mt-1 text-sm text-muted">Poin menarik terdekat (ilustrasi/demo).</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {byCategory.map((group) => (
              <div key={group.category} className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: { education: "#2563eb", health: "#dc2626", retail: "#b45309", transport: "#475569", leisure: "#15803d" }[group.category] }} aria-hidden />
                  {group.label}
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {group.items.map((p) => (
                    <li key={p.id} className="flex justify-between gap-3 text-muted">
                      <span className="text-fg">{p.name}</span>
                      <span className="shrink-0 text-xs">{p.distanceNote}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 font-display text-xl font-semibold text-fg">Cluster di Kawasan</h2>
          <div className="flex flex-wrap gap-2">
            {clusters.map((c) => (
              <Link key={c.id} href={`/clusters/${c.slug}`} className="rounded-full border border-border-strong px-3 py-1.5 text-sm text-muted hover:border-accent/50 hover:text-accent-text">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
