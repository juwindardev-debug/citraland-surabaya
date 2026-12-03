import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getClusterBySlug } from "@/lib/services/catalog";
import { getSession } from "@/lib/auth/session";
import { isClusterFavorited } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { ClusterFavoriteButton } from "./cluster-favorite-button";
import { LeadForm } from "./lead-form";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cluster = await getClusterBySlug(slug);
  return { title: cluster ? cluster.name : "Cluster" };
}

export default async function ClusterDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("cluster");
  const tc = await getTranslations("common");
  const cluster = await getClusterBySlug(slug);
  if (!cluster) notFound();

  const session = await getSession();
  const isLoggedIn = !!session?.user;
  const favorited = isLoggedIn ? await isClusterFavorited(session!.user.id, cluster.id) : false;
  const STATUS: Record<string, string> = { available: "border-success/30 bg-success/10 text-success", coming_soon: "border-warning/30 bg-warning/10 text-warning", sold_out: "border-danger/30 bg-danger/10 text-danger" };

  return (
    <>
      <SiteHeader />
      <main>
        <div className="relative h-[340px] w-full overflow-hidden bg-surface-2 md:h-[440px]">
          {cluster.heroImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cluster.heroImageUrl} alt={cluster.name} className="h-full w-full object-cover" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1200px] px-4 pb-8 md:px-6">
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS[cluster.status] ?? STATUS.available}`}>{cluster.status}</span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">{cluster.name}</h1>
            {cluster.tagline ? <p className="mt-1 text-white/85">{cluster.tagline}</p> : null}
          </div>
        </div>

        <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
          <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
            <Link href="/clusters" className="hover:text-fg">{tc("detail") === "Detail" ? "Cluster" : "Clusters"}</Link> / <span className="text-fg">{cluster.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-muted">{t("fromLabel")}</p>
                <p className="font-display text-2xl font-semibold text-accent-text tabular-nums">{formatIDR(cluster.priceFromIdr)}</p>
                <ClusterFavoriteButton clusterId={cluster.id} initial={favorited} isLoggedIn={isLoggedIn} />
              </div>
              {cluster.description ? <p className="mt-4 max-w-2xl leading-relaxed text-muted">{cluster.description}</p> : null}

              <h2 className="mt-10 font-display text-xl font-semibold text-fg">{t("typesTitle")}</h2>
              {cluster.types.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{t("noTypes")}</p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {cluster.types.map((ty) => (
                    <div key={ty.id} className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
                      <div className="aspect-[3/2] overflow-hidden bg-surface-2">
                        {ty.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={ty.imageUrl} alt={ty.name} loading="lazy" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-fg">{ty.name}</h3>
                          <Link href={`/types/${ty.slug}`} className="text-xs text-accent-text hover:underline">{tc("detail")} →</Link>
                        </div>
                        <p className="mt-1 text-xs text-muted">{ty.bedrooms} KT · {ty.bathrooms} KM · LT {ty.landAreaM2}m² · LB {ty.buildAreaM2}m²</p>
                        <p className="mt-2 text-sm font-medium text-accent-text tabular-nums">{formatIDR(ty.priceFromIdr)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cluster.nearbyFacilities.length > 0 ? (
                <>
                  <h2 className="mt-10 font-display text-xl font-semibold text-fg">{t("facilitiesTitle")}</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {cluster.nearbyFacilities.map((f) => (
                      <span key={f.id} className="rounded-full border border-border-strong px-3 py-1 text-sm text-muted">{f.name}{f.distanceNote ? <span className="text-xs text-accent-text"> · {f.distanceNote}</span> : null}</span>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <aside className="h-fit rounded-[var(--radius-lg)] border border-border bg-surface p-5 md:sticky md:top-20">
              <h2 className="font-display text-lg font-semibold text-fg">{t("bookTitle")}</h2>
              <p className="mt-1 text-sm text-muted">{t("bookDesc")}</p>
              <Link href="/book" className="mt-3 block rounded-full bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90">{t("bookCta")}</Link>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted">{t("location")}</span><span className="text-fg">{cluster.locationNote ?? "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted">{t("typeCount")}</span><span className="text-fg">{cluster.types.length}</span></div>
              </div>
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="font-display text-base font-semibold text-fg">{t("requestInfo")}</h3>
                <div className="mt-2"><LeadForm clusterId={cluster.id} /></div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
