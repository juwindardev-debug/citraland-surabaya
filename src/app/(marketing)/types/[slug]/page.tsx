import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarDays } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getHouseTypeBySlug, getRelatedHouseTypes } from "@/lib/services/catalog";
import { getSession } from "@/lib/auth/session";
import { isHouseTypeFavorited } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { Gallery } from "@/components/ui/gallery";
import { LeadForm } from "@/components/site/lead-form";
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
  const related = await getRelatedHouseTypes(type.clusterId, type.id, 3);

  const galleryImages =
    type.images.length > 0 ? type.images : type.imageUrl ? [{ id: "primary", url: type.imageUrl, alt: `${type.name} (demo)` }] : [];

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
            {/* Photo gallery (real photos, NOT a floor plan) with lightbox. */}
            <Gallery images={galleryImages} />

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

            {/* Primary CTAs: book a visit + favourite/compare */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Link href="/book" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition hover:opacity-90">
                <CalendarDays className="h-4 w-4" aria-hidden /> Book a Visit
              </Link>
              <HouseTypeActions houseTypeId={type.id} initialFav={fav} isLoggedIn={isLoggedIn} />
            </div>
            <p className="mt-2 text-xs text-muted">{t("priceNote")}</p>

            {/* Inquiry form — stores a real, consent-captured lead server-side. */}
            <div className="mt-7 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
              <h2 className="font-display text-lg font-semibold text-fg">Minta Informasi</h2>
              <p className="mb-4 mt-1 text-sm text-muted">Tertarik dengan tipe ini? Tim kami akan menghubungi Anda. (Data ilustrasi/demo.)</p>
              <LeadForm clusterId={type.clusterId} houseTypeId={type.id} />
            </div>
          </div>
        </div>

        {/* Related properties (same cluster) */}
        {related.length > 0 ? (
          <section className="mt-16">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-semibold text-fg">Tipe lain di {type.clusterName}</h2>
              <Link href={`/clusters/${type.clusterSlug}`} className="link-line inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                Lihat cluster <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} href={`/types/${r.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                  <div className="relative aspect-[3/2] overflow-hidden bg-surface-2">
                    {r.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.imageUrl} alt={r.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]" />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg font-semibold text-fg">{r.name}</h3>
                    <p className="mt-1 text-xs text-muted">{r.bedrooms} KT · {r.bathrooms} KM · LT {r.landAreaM2}m²</p>
                    <p className="mt-2 font-display text-base font-semibold text-accent-text tabular-nums">{formatIDR(r.priceFromIdr)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
