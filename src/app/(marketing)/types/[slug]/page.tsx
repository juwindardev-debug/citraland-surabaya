import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getHouseTypeBySlug } from "@/lib/services/catalog";
import { getSession } from "@/lib/auth/session";
import { isHouseTypeFavorited } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { HouseTypeActions } from "./house-type-actions";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getHouseTypeBySlug(slug);
  return { title: t ? t.name : "Type" };
}

export default async function HouseTypeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("type");
  const type = await getHouseTypeBySlug(slug);
  if (!type) notFound();

  const session = await getSession();
  const isLoggedIn = !!session?.user;
  const fav = isLoggedIn ? await isHouseTypeFavorited(session!.user.id, type.id) : false;

  const specs = [
    { label: t("bedrooms"), value: `${type.bedrooms}` },
    { label: t("bathrooms"), value: `${type.bathrooms}` },
    { label: t("land"), value: `${type.landAreaM2} m²` },
    { label: t("build"), value: `${type.buildAreaM2} m²` },
    { label: t("floors"), value: `${type.floors}` },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-4 py-10 md:px-6">
        <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/clusters" className="hover:text-fg">Cluster</Link> /{" "}
          <Link href={`/clusters/${type.clusterSlug}`} className="hover:text-fg">{type.clusterName}</Link> /{" "}
          <span className="text-fg">{type.name}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-2">
          <div>
            {/* Primary house photo (from the gallery) — deliberately NOT a floor plan. */}
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
              {type.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={type.imageUrl} alt={`${type.name} — foto hunian (demo)`} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center text-muted">Foto belum tersedia</div>
              )}
            </div>
            {type.images.length > 1 ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {type.images.slice(1, 4).map((img) => (
                  <div key={img.id} className="overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.alt ?? type.name} loading="lazy" className="aspect-square w-full object-cover" />
                  </div>
                ))}
              </div>
            ) : null}

            {/* Floor plan — shown only when a real one exists; otherwise an honest, labelled placeholder. */}
            <div className="mt-4 rounded-[var(--radius-lg)] border border-border bg-surface p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-fg">Denah lantai</h2>
                <span className="rounded-full border border-border-strong px-2 py-0.5 text-[11px] text-muted">Ilustrasi/demo</span>
              </div>
              {type.floorPlanUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={type.floorPlanUrl} alt={`Denah ${type.name}`} className="w-full rounded-[var(--radius-md)] border border-border object-cover" />
              ) : (
                <div className="grid aspect-[16/9] place-items-center rounded-[var(--radius-md)] border border-dashed border-border bg-surface-2 px-4 text-center text-xs text-muted">
                  Denah belum tersedia untuk data demo ini.
                </div>
              )}
            </div>
          </div>

          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">{type.name}</h1>
            <Link href={`/clusters/${type.clusterSlug}`} className="text-sm text-accent-text hover:underline">{type.clusterName}</Link>
            <p className="mt-3 font-display text-2xl font-semibold text-accent-text tabular-nums">{formatIDR(type.priceFromIdr)}</p>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              {specs.map((sp) => (
                <div key={sp.label} className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2">
                  <dt className="text-xs text-muted">{sp.label}</dt>
                  <dd className="text-sm font-medium text-fg">{sp.value}</dd>
                </div>
              ))}
            </dl>

            {type.description ? <p className="mt-5 text-sm leading-relaxed text-muted">{type.description}</p> : null}

            <div className="mt-6"><HouseTypeActions houseTypeId={type.id} initialFav={fav} isLoggedIn={isLoggedIn} /></div>
            <p className="mt-2 text-xs text-muted">{t("priceNote")}</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
