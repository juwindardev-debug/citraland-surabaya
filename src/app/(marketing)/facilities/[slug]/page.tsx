import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getFacilityBySlug, getRelatedFacilities } from "@/lib/services/content";
import { Gallery } from "@/components/ui/gallery";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await getFacilityBySlug(slug);
  return { title: f ? f.name : "Fasilitas" };
}

export default async function FacilityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await getFacilityBySlug(slug);
  if (!f) notFound();

  const related = await getRelatedFacilities(f.id, f.category, 3);
  const galleryImages =
    f.gallery && f.gallery.length > 0
      ? f.gallery.map((g, i) => ({ id: `${f.id}-${i}`, url: g.url, alt: g.alt ?? f.name }))
      : f.imageUrl
        ? [{ id: f.id, url: f.imageUrl, alt: f.name }]
        : [];

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <div className="relative h-[360px] w-full overflow-hidden bg-surface-2 md:h-[460px]">
          {f.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.imageUrl} alt={f.name} className="h-full w-full object-cover" />
          ) : null}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1200px] px-4 pb-10 md:px-6">
            <nav className="mb-4 flex items-center gap-1.5 text-sm text-white/70" aria-label="Breadcrumb">
              <Link href="/facilities" className="hover:text-white">Fasilitas</Link>
              <span aria-hidden>/</span>
              <span className="text-white">{f.category}</span>
            </nav>
            <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">{f.category}</span>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">{f.name}</h1>
          </div>
        </div>

        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            <div>
              <p className="max-w-2xl text-lg leading-relaxed text-fg/90">{f.description}</p>
              <p className="mt-2 text-xs text-muted">Data ilustrasi/demo.</p>

              {f.highlights && f.highlights.length > 0 ? (
                <div className="mt-8">
                  <h2 className="font-display text-xl font-semibold text-fg">Sorotan</h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {f.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm text-fg">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" aria-hidden /> {h}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {galleryImages.length > 0 ? (
                <div className="mt-10">
                  <h2 className="mb-3 font-display text-xl font-semibold text-fg">Galeri</h2>
                  <Gallery images={galleryImages} />
                </div>
              ) : null}
            </div>

            <aside className="h-fit space-y-5 md:sticky md:top-20">
              <div className="card-luxe rounded-[var(--radius-lg)] p-6">
                <h2 className="font-display text-lg font-semibold text-fg">Cluster terkait</h2>
                {f.clusters.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {f.clusters.map((c) => (
                      <li key={c.id}>
                        <Link href={`/clusters/${c.slug}`} className="flex items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-sm text-fg transition hover:bg-surface-2">
                          <span>{c.name}</span>
                          <span className="text-xs text-muted">{c.distanceNote ?? "—"}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted">Fasilitas kawasan untuk semua cluster.</p>
                )}
                <Link href="/clusters" className="link-line mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                  Lihat cluster <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              {f.mapX != null && f.mapY != null ? (
                <div className="card-luxe rounded-[var(--radius-lg)] p-6">
                  <h2 className="font-display text-lg font-semibold text-fg">Lokasi di kawasan</h2>
                  <p className="mt-1 text-sm text-muted">Posisi ilustratif pada masterplan.</p>
                  <Link href="/master-plan" className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border-strong px-4 py-2 text-sm font-medium text-fg transition hover:border-accent/50 hover:text-accent-text">
                    Buka master plan <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              ) : null}
            </aside>
          </div>

          {related.length > 0 ? (
            <section className="mt-16">
              <h2 className="font-display text-2xl font-semibold text-fg">Fasilitas terkait</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.id} href={`/facilities/${r.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                      {r.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.imageUrl} alt={r.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]" />
                      ) : null}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg font-semibold text-fg">{r.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">{r.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
