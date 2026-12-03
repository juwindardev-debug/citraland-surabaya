import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listClusters } from "@/lib/services/catalog";
import { clusterParamsToQuery, parseClusterParams } from "@/lib/domain/catalog";
import { formatIDR } from "@/lib/domain/money";
import { ClusterFilters } from "./cluster-filters";

export const metadata = { title: "Clusters" };

export default async function ClustersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getTranslations("clusters");
  const tc = await getTranslations("common");
  const sp = await searchParams;
  const params = parseClusterParams(sp);
  const { items, total, page, totalPages } = await listClusters(params);
  const pageHref = (p: number) => `/clusters?${clusterParamsToQuery({ ...params, page: p })}`;

  const STATUS: Record<string, string> = {
    available: "border-success/30 bg-success/10 text-success",
    coming_soon: "border-warning/30 bg-warning/10 text-warning",
    sold_out: "border-danger/30 bg-danger/10 text-danger",
  };
  const STATUS_LABEL: Record<string, string> = { available: t("statusAvailable"), coming_soon: t("statusComingSoon"), sold_out: t("statusSoldOut") };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <div className="mb-9">
          <span className="eyebrow">CitraLand · Master-planned</span>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">{t("title")}</h1>
          <p className="mt-2 text-sm text-muted">{params.q ? t("forQuery", { count: total, q: params.q }) : t("count", { count: total })} · demo</p>
        </div>

        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <ClusterFilters current={{ q: params.q, status: params.status ?? "", minPrice: params.minPriceIdr != null ? String(params.minPriceIdr) : "", maxPrice: params.maxPriceIdr != null ? String(params.maxPriceIdr) : "", sort: params.sort }} />

          <div>
            {items.length === 0 ? (
              <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
                {t("empty")}{" "}
                <Link href="/clusters" className="text-accent-text hover:underline">{tc("reset")}</Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((c) => (
                  <Link key={c.id} href={`/clusters/${c.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                      {c.heroImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.heroImageUrl} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" />
                      ) : null}
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <span className={`absolute left-3 top-3 shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${STATUS[c.status] ?? STATUS.available}`}>{STATUS_LABEL[c.status] ?? c.status}</span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-xl font-semibold text-fg">{c.name}</h3>
                      <p className="mt-1 line-clamp-1 text-sm text-muted">{c.tagline}</p>
                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.12em] text-muted">{tc("from")}</div>
                          <div className="font-display text-lg font-semibold text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</div>
                        </div>
                        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">{c.typeCount} {tc("types")}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {totalPages > 1 ? (
              <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
                <Link href={pageHref(page - 1)} aria-disabled={page <= 1} className={`rounded-full border border-border-strong px-4 py-1.5 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-surface"}`}>{t("prev")}</Link>
                <span className="px-2 text-sm text-muted">{t("page", { page, total: totalPages })}</span>
                <Link href={pageHref(page + 1)} aria-disabled={page >= totalPages} className={`rounded-full border border-border-strong px-4 py-1.5 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-surface"}`}>{t("next")}</Link>
              </nav>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
