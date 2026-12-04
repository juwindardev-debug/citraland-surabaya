import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getClusterBySlug } from "@/lib/services/catalog";
import { getSession } from "@/lib/auth/session";
import { isClusterFavorited } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { Gallery } from "@/components/ui/gallery";
import { LeadForm } from "@/components/site/lead-form";
import { ClusterFavoriteButton } from "./cluster-favorite-button";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cluster = await getClusterBySlug(slug);
  return { title: cluster ? cluster.name : "Cluster" };
}

export default async function ClusterDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("cluster");
  const tc = await getTranslations("common");
  const tcl = await getTranslations("clusters");
  const cluster = await getClusterBySlug(slug);
  if (!cluster) notFound();

  const session = await getSession();
  const isLoggedIn = !!session?.user;
  const favorited = isLoggedIn ? await isClusterFavorited(session!.user.id, cluster.id) : false;
  const STATUS: Record<string, string> = { available: "border-success/30 bg-success/10 text-success", coming_soon: "border-warning/30 bg-warning/10 text-warning", sold_out: "border-danger/30 bg-danger/10 text-danger" };
  const STATUS_LABEL: Record<string, string> = { available: tcl("statusAvailable"), coming_soon: tcl("statusComingSoon"), sold_out: tcl("statusSoldOut") };

  return (
    <>
      <SiteHeader />
      <main>
        <div className="relative h-[420px] w-full overflow-hidden bg-surface-2 md:h-[540px]">
          {cluster.heroImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cluster.heroImageUrl} alt={cluster.name} className="h-full w-full object-cover" />
          ) : null}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
          <div className="grain absolute inset-0" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1200px] px-4 pb-10 md:px-6">
            <nav className="mb-5 flex items-center gap-1.5 text-sm text-white/70" aria-label="Breadcrumb">
              <Link href="/clusters" className="hover:text-white">{tc("detail") === "Detail" ? "Cluster" : "Clusters"}</Link>
              <span aria-hidden>/</span>
              <span className="text-white">{cluster.name}</span>
            </nav>
            <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${STATUS[cluster.status] ?? STATUS.available}`}>{STATUS_LABEL[cluster.status] ?? cluster.status}</span>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">{cluster.name}</h1>
            {cluster.tagline ? <p className="mt-2 max-w-xl text-lg text-white/85">{cluster.tagline}</p> : null}
          </div>
        </div>

        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{t("fromLabel")}</p>
                  <p className="font-display text-3xl font-semibold text-accent-text tabular-nums">{formatIDR(cluster.priceFromIdr)}</p>
                </div>
                <ClusterFavoriteButton clusterId={cluster.id} initial={favorited} isLoggedIn={isLoggedIn} />
              </div>

              {cluster.gallery.length > 0 ? (
                <div className="mt-7">
                  <Gallery images={cluster.gallery} />
                </div>
              ) : null}

              {cluster.description ? <p className="mt-6 max-w-2xl leading-relaxed text-muted">{cluster.description}</p> : null}

              <div className="mt-12 flex items-end justify-between">
                <h2 className="font-display text-2xl font-semibold text-fg">{t("typesTitle")}</h2>
                <span className="text-sm text-muted">{cluster.types.length} {tc("types")}</span>
              </div>
              {cluster.types.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{t("noTypes")}</p>
              ) : (
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {cluster.types.map((ty) => (
                    <Link key={ty.id} href={`/types/${ty.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                      <div className="relative aspect-[3/2] overflow-hidden bg-surface-2">
                        {ty.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={ty.imageUrl} alt={ty.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]" />
                        ) : null}
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-lg font-semibold text-fg">{ty.name}</h3>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-text">{tc("detail")} <span aria-hidden>→</span></span>
                        </div>
                        <p className="mt-1.5 text-xs text-muted">{ty.bedrooms} KT · {ty.bathrooms} KM · LT {ty.landAreaM2}m² · LB {ty.buildAreaM2}m²</p>
                        <p className="mt-3 font-display text-base font-semibold text-accent-text tabular-nums">{formatIDR(ty.priceFromIdr)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {cluster.nearbyFacilities.length > 0 ? (
                <>
                  <h2 className="mt-12 font-display text-2xl font-semibold text-fg">{t("facilitiesTitle")}</h2>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {cluster.nearbyFacilities.map((f) => (
                      <span key={f.id} className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm text-muted shadow-[var(--shadow-soft)]">{f.name}{f.distanceNote ? <span className="text-xs text-accent-text"> · {f.distanceNote}</span> : null}</span>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <aside className="card-luxe h-fit rounded-[var(--radius-lg)] p-6 md:sticky md:top-20">
              <h2 className="font-display text-xl font-semibold text-fg">{t("bookTitle")}</h2>
              <p className="mt-1 text-sm text-muted">{t("bookDesc")}</p>
              <Link href="/book" className="mt-4 block rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition hover:opacity-90">{t("bookCta")}</Link>
              <div className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
                <div className="flex justify-between gap-3"><span className="text-muted">{t("location")}</span><span className="text-right text-fg">{cluster.locationNote ?? "—"}</span></div>
                <div className="flex justify-between gap-3"><span className="text-muted">{t("typeCount")}</span><span className="text-fg">{cluster.types.length}</span></div>
              </div>
              <div className="mt-5 border-t border-border pt-5">
                <h3 className="font-display text-base font-semibold text-fg">{t("requestInfo")}</h3>
                <div className="mt-3"><LeadForm clusterId={cluster.id} /></div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
