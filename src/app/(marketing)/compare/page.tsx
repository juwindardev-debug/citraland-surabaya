import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getHouseTypesByIds } from "@/lib/services/catalog";
import { parseCompareIds } from "@/lib/domain/compare";
import { formatIDR } from "@/lib/domain/money";

export const metadata = { title: "Bandingkan" };

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const ids = parseCompareIds(sp.ids);
  const types = await getHouseTypesByIds(ids);

  const rows: { label: string; get: (t: (typeof types)[number]) => string }[] = [
    { label: "Cluster", get: (t) => t.clusterName },
    { label: "Harga mulai", get: (t) => formatIDR(t.priceFromIdr) },
    { label: "Kamar tidur", get: (t) => `${t.bedrooms}` },
    { label: "Kamar mandi", get: (t) => `${t.bathrooms}` },
    { label: "Luas tanah", get: (t) => `${t.landAreaM2} m²` },
    { label: "Luas bangunan", get: (t) => `${t.buildAreaM2} m²` },
    { label: "Lantai", get: (t) => `${t.floors}` },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-4 py-10 md:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Bandingkan Tipe</h1>
        <p className="mt-2 text-muted">Bandingkan hingga 3 tipe rumah. (Maks 3)</p>

        {types.length === 0 ? (
          <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
            Belum ada tipe dipilih.{" "}
            <Link href="/clusters" className="text-accent-text underline hover:no-underline">
              Jelajahi cluster
            </Link>{" "}
            dan tekan “Bandingkan” pada tipe rumah.
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-[var(--radius-lg)] border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-4 py-3 font-medium text-muted">Spesifikasi</th>
                  {types.map((t) => (
                    <th key={t.id} className="px-4 py-3">
                      <Link href={`/types/${t.slug}`} className="font-display text-base font-semibold text-fg hover:text-accent-text">
                        {t.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3 text-muted">{r.label}</td>
                    {types.map((t) => (
                      <td key={t.id} className="px-4 py-3 text-fg tabular-nums">
                        {r.get(t)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
