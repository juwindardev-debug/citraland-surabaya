import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listClusters } from "@/lib/services/catalog";
import { clusterParamsToQuery, parseClusterParams } from "@/lib/domain/catalog";
import { formatIDR } from "@/lib/domain/money";
import { ClusterFilters } from "./cluster-filters";

export const metadata = { title: "Cluster" };

const STATUS: Record<string, { label: string; cls: string }> = {
  available: { label: "Tersedia", cls: "border-success/30 bg-success/10 text-success" },
  coming_soon: { label: "Segera", cls: "border-warning/30 bg-warning/10 text-warning" },
  sold_out: { label: "Terjual", cls: "border-danger/30 bg-danger/10 text-danger" },
};

export default async function ClustersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const params = parseClusterParams(sp);
  const { items, total, page, totalPages } = await listClusters(params);
  const pageHref = (p: number) => `/clusters?${clusterParamsToQuery({ ...params, page: p })}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Cluster</h1>
          <p className="mt-1 text-sm text-muted">{total} cluster{params.q ? ` untuk “${params.q}”` : ""} · data ilustrasi/demo</p>
        </div>

        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <ClusterFilters
            current={{
              q: params.q,
              status: params.status ?? "",
              minPrice: params.minPriceIdr != null ? String(params.minPriceIdr) : "",
              maxPrice: params.maxPriceIdr != null ? String(params.maxPriceIdr) : "",
              sort: params.sort,
            }}
          />

          <div>
            {items.length === 0 ? (
              <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
                Tidak ada cluster yang cocok dengan filter Anda.{" "}
                <Link href="/clusters" className="text-accent-text hover:underline">
                  Reset
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((c) => {
                  const s = STATUS[c.status] ?? STATUS.available;
                  return (
                    <Link key={c.id} href={`/clusters/${c.slug}`} className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-accent/50">
                      <div className="aspect-[4/3] overflow-hidden bg-surface-2">
                        {c.heroImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.heroImageUrl} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : null}
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-semibold text-fg">{c.name}</h3>
                          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-sm text-muted">{c.tagline}</p>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="text-fg">Mulai <span className="font-medium text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</span></span>
                          <span className="text-xs text-muted">{c.typeCount} tipe</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {totalPages > 1 ? (
              <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Paginasi">
                <Link href={pageHref(page - 1)} aria-disabled={page <= 1} className={`rounded-full border border-border-strong px-4 py-1.5 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-surface"}`}>
                  Sebelumnya
                </Link>
                <span className="px-2 text-sm text-muted">Halaman {page} / {totalPages}</span>
                <Link href={pageHref(page + 1)} aria-disabled={page >= totalPages} className={`rounded-full border border-border-strong px-4 py-1.5 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-surface"}`}>
                  Berikutnya
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
