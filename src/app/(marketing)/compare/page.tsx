import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getHouseTypesByIds } from "@/lib/services/catalog";
import { parseCompareIds, rowDiffers } from "@/lib/domain/compare";
import { formatIDR } from "@/lib/domain/money";
import { CompareRemoveButton } from "./compare-remove-button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Bandingkan", robots: { index: false, follow: false } };

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const ids = parseCompareIds(sp.ids);
  const types = await getHouseTypesByIds(ids);

  const rows: { label: string; get: (t: (typeof types)[number]) => string; highlight?: boolean }[] = [
    { label: "Cluster", get: (t) => t.clusterName },
    { label: "Harga mulai", get: (t) => formatIDR(t.priceFromIdr), highlight: true },
    { label: "Kamar tidur", get: (t) => `${t.bedrooms}`, highlight: true },
    { label: "Kamar mandi", get: (t) => `${t.bathrooms}`, highlight: true },
    { label: "Luas tanah", get: (t) => `${t.landAreaM2} m²`, highlight: true },
    { label: "Luas bangunan", get: (t) => `${t.buildAreaM2} m²`, highlight: true },
    { label: "Lantai", get: (t) => `${t.floors}`, highlight: true },
    { label: "Fasilitas kawasan", get: (t) => `${t.facilityCount ?? 0} fasilitas`, highlight: true },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-4 py-10 md:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Bandingkan Tipe</h1>
        <p className="mt-2 text-muted">Bandingkan hingga 3 tipe rumah. Baris yang berbeda disorot. (Data ilustrasi/demo.)</p>

        {types.length === 0 ? (
          <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
            Belum ada tipe dipilih.{" "}
            <Link href="/clusters" className="text-accent-text underline hover:no-underline">
              Jelajahi cluster
            </Link>{" "}
            dan tekan “Bandingkan” pada tipe rumah.
          </div>
        ) : (
          <>
            {/* Mobile: stacked cards (one per type) — avoids horizontal-scroll context loss */}
            <div className="mt-8 space-y-4 md:hidden">
              {types.map((t) => (
                <div key={t.id} className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/types/${t.slug}`} className="font-display text-lg font-semibold text-fg hover:text-accent-text">
                      {t.name}
                    </Link>
                    <CompareRemoveButton allIds={ids} removeId={t.id} label={t.name} />
                  </div>
                  <dl className="mt-3 space-y-1.5 text-sm">
                    {rows.map((r) => (
                      <div key={r.label} className="flex justify-between gap-4 border-b border-border/60 pb-1.5 last:border-0">
                        <dt className="text-muted">{r.label}</dt>
                        <dd className="text-right font-medium text-fg tabular-nums">{r.get(t)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>

            {/* Desktop: comparison table with sticky label column + diff highlighting */}
            <div className="mt-8 hidden overflow-x-auto rounded-[var(--radius-lg)] border border-border md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left align-top">
                    <th className="sticky left-0 z-10 min-w-[150px] bg-surface px-4 py-3 font-medium text-muted">Spesifikasi</th>
                    {types.map((t) => (
                      <th key={t.id} className="min-w-[180px] px-4 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/types/${t.slug}`} className="font-display text-base font-semibold text-fg hover:text-accent-text">
                            {t.name}
                          </Link>
                          <CompareRemoveButton allIds={ids} removeId={t.id} label={t.name} />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const differs = r.highlight && rowDiffers(types.map((t) => r.get(t)));
                    return (
                      <tr key={r.label} className={cn("border-b border-border/60 last:border-0", differs && "bg-accent/5")}>
                        <td className="sticky left-0 z-10 bg-surface px-4 py-3 text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            {r.label}
                            {differs ? <span role="img" className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="berbeda" /> : null}
                          </span>
                        </td>
                        {types.map((t) => (
                          <td key={t.id} className={cn("px-4 py-3 tabular-nums", differs ? "font-semibold text-fg" : "text-fg")}>
                            {r.get(t)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Link href="/clusters" className="link-line inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                Tambah tipe lain
              </Link>
              {ids.length > 0 ? (
                <Link href="/compare" className="text-sm text-muted hover:text-fg">
                  Kosongkan perbandingan
                </Link>
              ) : null}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
