import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getHouseTypeBySlug } from "@/lib/services/catalog";
import { getSession } from "@/lib/auth/session";
import { isHouseTypeFavorited } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { HouseTypeActions } from "./house-type-actions";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getHouseTypeBySlug(slug);
  return { title: t ? t.name : "Tipe Rumah" };
}

export default async function HouseTypeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getHouseTypeBySlug(slug);
  if (!t) notFound();

  const session = await getSession();
  const isLoggedIn = !!session?.user;
  const fav = isLoggedIn ? await isHouseTypeFavorited(session!.user.id, t.id) : false;

  const specs = [
    { label: "Kamar tidur", value: `${t.bedrooms}` },
    { label: "Kamar mandi", value: `${t.bathrooms}` },
    { label: "Luas tanah", value: `${t.landAreaM2} m²` },
    { label: "Luas bangunan", value: `${t.buildAreaM2} m²` },
    { label: "Lantai", value: `${t.floors}` },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-4 py-10 md:px-6">
        <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/clusters" className="hover:text-fg">Cluster</Link> /{" "}
          <Link href={`/clusters/${t.clusterSlug}`} className="hover:text-fg">{t.clusterName}</Link> /{" "}
          <span className="text-fg">{t.name}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
              {t.floorPlanUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.floorPlanUrl} alt={t.name} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center text-muted">Tanpa gambar</div>
              )}
            </div>
            {t.images.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {t.images.slice(0, 3).map((img) => (
                  <div key={img.id} className="overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.alt ?? t.name} loading="lazy" className="aspect-square w-full object-cover" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">{t.name}</h1>
            <Link href={`/clusters/${t.clusterSlug}`} className="text-sm text-accent-text hover:underline">
              {t.clusterName}
            </Link>
            <p className="mt-3 font-display text-2xl font-semibold text-accent-text tabular-nums">{formatIDR(t.priceFromIdr)}</p>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              {specs.map((sp) => (
                <div key={sp.label} className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2">
                  <dt className="text-xs text-muted">{sp.label}</dt>
                  <dd className="text-sm font-medium text-fg">{sp.value}</dd>
                </div>
              ))}
            </dl>

            {t.description ? <p className="mt-5 text-sm leading-relaxed text-muted">{t.description}</p> : null}

            <div className="mt-6">
              <HouseTypeActions houseTypeId={t.id} initialFav={fav} isLoggedIn={isLoggedIn} />
            </div>
            <p className="mt-2 text-xs text-muted">Harga & ketersediaan bersifat ilustrasi/demo, bukan penawaran resmi.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
