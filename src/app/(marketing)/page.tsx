import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listClusters } from "@/lib/services/catalog";
import { listTestimonials, listFaqs } from "@/lib/services/content";
import { formatIDR } from "@/lib/domain/money";
import { TestimonialCard } from "@/components/site/testimonial-card";

export default async function HomePage() {
  const [featured, testimonials, faqs] = await Promise.all([
    listClusters({ q: "", status: null, minPriceIdr: null, maxPriceIdr: null, sort: "name", page: 1, pageSize: 3 }),
    listTestimonials(),
    listFaqs(),
  ]);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
            style={{ background: "radial-gradient(circle, oklch(0.66 0.10 70 / 0.5), transparent 60%)" }}
          />
          <div className="relative mx-auto max-w-[1200px] px-4 py-24 text-center md:px-6 md:py-32">
            <span className="rounded-full border border-accent-text/40 px-4 py-1 text-xs uppercase tracking-[0.25em] text-accent-text">
              Township · Green · Clean · Modern
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-fg sm:text-6xl">
              Hidup di kota taman yang <span className="text-brass-gradient">tertata &amp; terkoneksi</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-muted">
              Konsep hunian township hijau di Surabaya Barat — jelajahi master plan, cluster, dan tipe
              rumah, lalu jadwalkan kunjungan. (Konsep portofolio independen; data ilustrasi/demo.)
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/clusters" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">
                Jelajahi Cluster
              </Link>
              <Link href="/master-plan" className="rounded-full border border-border-strong px-6 py-3 text-sm font-medium text-fg hover:bg-surface">
                Lihat Master Plan
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">Cluster Pilihan</h2>
            <Link href="/clusters" className="text-sm text-accent-text hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.items.map((c) => (
              <Link
                key={c.id}
                href={`/clusters/${c.slug}`}
                className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-accent/50"
              >
                <div className="aspect-[4/3] overflow-hidden bg-surface-2">
                  {c.heroImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.heroImageUrl} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : null}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-fg">{c.name}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-muted">{c.tagline}</p>
                  <p className="mt-3 text-sm text-fg">
                    Mulai <span className="font-medium text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {testimonials.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
            <h2 className="mb-6 font-display text-2xl font-semibold tracking-tight text-fg">Kata Penghuni (demo)</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <TestimonialCard key={t.id} quote={t.quote} author={t.author} role={t.role} rating={t.rating} />
              ))}
            </div>
          </section>
        ) : null}

        {faqs.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">Pertanyaan Umum</h2>
              <Link href="/faq" className="text-sm text-accent-text hover:underline">Lihat semua</Link>
            </div>
            <div className="mt-4 max-w-2xl space-y-2">
              {faqs.slice(0, 3).map((f) => (
                <div key={f.id} className="rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
                  <p className="text-sm font-medium text-fg">{f.question}</p>
                  <p className="mt-1 text-sm text-muted">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    available: { label: "Tersedia", cls: "border-success/30 bg-success/10 text-success" },
    coming_soon: { label: "Segera", cls: "border-warning/30 bg-warning/10 text-warning" },
    sold_out: { label: "Terjual", cls: "border-danger/30 bg-danger/10 text-danger" },
  };
  const s = map[status] ?? map.available;
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>;
}
