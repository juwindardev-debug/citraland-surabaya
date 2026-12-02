import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listMasterPlanClusters } from "@/lib/services/catalog";

export const metadata = { title: "Lokasi" };

// Travel times are ILLUSTRATIVE/DEMO — not official.
const TRAVEL = [
  { label: "Supermarket", time: "±5 menit" },
  { label: "Rumah Sakit", time: "±8 menit" },
  { label: "Bank", time: "±5 menit" },
  { label: "Taman", time: "±5 menit" },
  { label: "Universitas", time: "±10 menit" },
  { label: "Pusat Kota", time: "±30 menit" },
  { label: "Bandara", time: "±45 menit" },
  { label: "Tol", time: "±10 menit" },
];

export default async function LocationPage() {
  const clusters = await listMasterPlanClusters();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Lokasi &amp; Konektivitas</h1>
          <p className="mt-2 text-muted">
            Kawasan township di Surabaya Barat, terhubung jalur lingkar luar &amp; radial road. (Peta skematik &
            waktu tempuh bersifat ilustrasi/demo.)
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
            {/* Stylized static map (no external map API dependency) */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(0deg, oklch(0.94 0.01 150 / 0.6) 1px, transparent 1px), linear-gradient(90deg, oklch(0.94 0.01 150 / 0.6) 1px, transparent 1px)",
                backgroundSize: "10% 10%",
              }}
            />
            <div aria-hidden className="absolute left-0 right-0 top-1/2 h-1 bg-primary/30" />
            <div aria-hidden className="absolute bottom-0 left-1/3 top-0 w-1 bg-accent/30" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow">
              CitraLand (demo)
            </div>
            <p className="absolute bottom-3 left-3 rounded bg-bg/80 px-2 py-1 text-[11px] text-muted">Peta skematik — bukan lokasi sebenarnya</p>
          </div>

          <aside className="h-fit rounded-[var(--radius-lg)] border border-border bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-fg">Waktu Tempuh (ilustrasi)</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {TRAVEL.map((t) => (
                <div key={t.label} className="flex justify-between border-b border-border/60 pb-1 last:border-0">
                  <dt className="text-muted">{t.label}</dt>
                  <dd className="text-fg">{t.time}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted">
              Alamat demo: Office Park 1, CitraLand Utama Rd, Surabaya Barat.
            </p>
          </aside>
        </div>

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
