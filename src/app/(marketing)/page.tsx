import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { ArrowRight, ArrowUpRight, ShieldCheck, Trees, Waves, Wifi } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listClusters, listMasterPlanClusters } from "@/lib/services/catalog";
import { listFacilities, listTestimonials, listFaqs, listArticles } from "@/lib/services/content";
import { formatIDR } from "@/lib/domain/money";
import { Reveal } from "@/components/landing/reveal";
import { ScrollFXMount } from "@/components/landing/scroll-fx-mount";
import { CountUp } from "@/components/landing/count-up";
import { Marquee } from "@/components/landing/marquee";
import { TestimonialCard } from "@/components/site/testimonial-card";

const HERO_IMG = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=2200&q=80&auto=format&fit=crop";
const MASTERPLAN_IMG = "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?w=1600&q=75&auto=format&fit=crop";
const MARQUEE = ["Green", "Clean", "Modern", "Connected", "Master-planned", "Gated & Secure"];

const PILLARS = [
  { key: "green", icon: Trees, title: "Green", descId: "Lingkungan asri, taman, dan ruang terbuka hijau di seluruh kawasan.", descEn: "Leafy environment, parks and green open space across the township.", img: "photo-1416879595882-3373a0480b5b" },
  { key: "clean", icon: Waves, title: "Clean", descId: "Infrastruktur bawah tanah & water treatment untuk kebersihan berkelanjutan.", descEn: "Underground infrastructure & water treatment for lasting cleanliness.", img: "photo-1470252649378-9c29740c9fa8" },
  { key: "modern", icon: ShieldCheck, title: "Modern", descId: "Desain kontemporer, smart home, dan tata kota masa depan.", descEn: "Contemporary design, smart home, and future-ready urban planning.", img: "photo-1600607687939-ce8a6c25118c" },
  { key: "connected", icon: Wifi, title: "Connected", descId: "Akses tol & radial road, dekat pusat bisnis, pendidikan, dan kesehatan.", descEn: "Highway & radial road access, near business, education, and healthcare.", img: "photo-1449824913935-59a10b8d2000" },
] as const;

/** Facilities shown on the homepage - a curated, visually rich subset that tells a story. */
const HOME_FACILITY_SLUGS = ["clubhouse", "recreation", "sports", "education", "market", "worship"];

const STATUS_STYLES: Record<string, string> = {
  available: "border-success/30 bg-success/10 text-success",
  coming_soon: "border-warning/30 bg-warning/10 text-warning",
  sold_out: "border-danger/30 bg-danger/10 text-danger",
};

export default async function HomePage() {
  const t = await getTranslations("home");
  const tc = await getTranslations("clusters");
  const tcm = await getTranslations("common");
  const locale = await getLocale();
  const [featured, facilities, testimonials, faqs, articles, allClusters] = await Promise.all([
    listClusters({ q: "", status: null, minPriceIdr: null, maxPriceIdr: null, sort: "name", page: 1, pageSize: 3 }),
    listFacilities(),
    listTestimonials(),
    listFaqs(),
    listArticles(),
    listMasterPlanClusters(),
  ]);

  const uimg = (id: string, w = 1200) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;
  const homeFacilities = HOME_FACILITY_SLUGS.map((slug) => facilities.find((f) => f.slug === slug)).filter(
    (f): f is (typeof facilities)[number] => Boolean(f),
  );

  const stats = [
    { value: 2500, suffix: " Ha", label: t("statTotal") },
    { value: 1100, suffix: " Ha", label: t("statDeveloped") },
    { value: 13000, suffix: "+", label: t("statFamilies") },
    { value: allClusters.length, suffix: "", label: t("statClusters") },
  ];
  const statusLabel = (s: string) =>
    s === "available" ? tc("statusAvailable") : s === "coming_soon" ? tc("statusComingSoon") : s === "sold_out" ? tc("statusSoldOut") : s;

  return (
    <>
      <ScrollFXMount />
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative min-h-[92vh] overflow-hidden">
          <div className="absolute inset-0" data-parallax="0.15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMG} alt="" aria-hidden className="animate-kenburns h-full w-full object-cover" />
          </div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-transparent" />
          <div className="grain absolute inset-0" aria-hidden />

          <div className="relative mx-auto flex min-h-[92vh] max-w-[1200px] flex-col justify-end px-4 pb-16 pt-28 md:px-6 md:pb-24">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-white/85 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              {t("heroBadge")}
            </span>
            <h1 className="mt-6 max-w-4xl font-display text-[2.75rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl">
              {t("heroTitleBefore")} <span className="text-brass-gradient">{t("heroTitleAccent")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-white/80">{t("heroSubtitle")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/clusters" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-lift)] transition hover:opacity-90">
                {t("ctaExplore")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href="/master-plan" className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/10">
                {t("ctaMasterPlan")}
              </Link>
              <Link href="/book" className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/15 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-accent/25">
                {t("ctaBook")}
              </Link>
            </div>
          </div>

          {/* Floating stats bar bridging hero and content */}
          <div className="absolute inset-x-0 bottom-0 translate-y-1/2 px-4 md:px-6">
            <div className="mx-auto grid max-w-[1080px] grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border shadow-[var(--shadow-lift)] md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-surface px-5 py-5 text-center md:px-6 md:py-6">
                  <div className="font-display text-2xl font-semibold text-fg sm:text-3xl">
                    <CountUp to={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted">{s.label}</div>
                  <div className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-muted">ilustrasi/demo</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* spacer for the overhanging stats bar */}
        <div className="h-24 md:h-28" />

        <Marquee items={MARQUEE} />

        {/* Pillars */}
        <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{t("pillarsEyebrow")}</span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{t("pillarsTitle")}</h2>
          </Reveal>

          {/* Varied editorial layouts - NOT a uniform icon grid. Each pillar has its own composition. */}
          <div className="mt-10 space-y-5">
            <div className="grid gap-5 lg:grid-cols-3">
              {/* 1 - full-bleed hero image with overlaid copy */}
              <Reveal className="lg:col-span-2">
                <PillarFeature pillar={PILLARS[0]} desc={locale === "en" ? PILLARS[0].descEn : PILLARS[0].descId} imgUrl={uimg(PILLARS[0].img, 1400)} />
              </Reveal>
              {/* 2 - tall portrait image card */}
              <Reveal delay={0.06}>
                <PillarTall pillar={PILLARS[1]} desc={locale === "en" ? PILLARS[1].descEn : PILLARS[1].descId} imgUrl={uimg(PILLARS[1].img, 900)} />
              </Reveal>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {/* 3 - text-first card with icon chip + offset image */}
              <Reveal>
                <PillarText pillar={PILLARS[2]} desc={locale === "en" ? PILLARS[2].descEn : PILLARS[2].descId} imgUrl={uimg(PILLARS[2].img, 900)} />
              </Reveal>
              {/* 4 - wide cinematic panorama */}
              <Reveal className="lg:col-span-2" delay={0.06}>
                <PillarFeature pillar={PILLARS[3]} desc={locale === "en" ? PILLARS[3].descEn : PILLARS[3].descId} imgUrl={uimg(PILLARS[3].img, 1600)} />
              </Reveal>
            </div>
          </div>
        </section>

        {/* Featured clusters */}
        <section className="border-y border-border bg-surface-2/40">
          <div className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <span className="eyebrow">{t("featuredEyebrow")}</span>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{t("featuredTitle")}</h2>
              </div>
              <Link href="/clusters" className="link-line inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                {tcm("viewAll")} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.items.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.06}>
                  <Link href={`/clusters/${c.slug}`} className="lift group block overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                      {c.heroImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.heroImageUrl} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" />
                      ) : null}
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${STATUS_STYLES[c.status] ?? STATUS_STYLES.available}`}>
                        {statusLabel(c.status)}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-xl font-semibold text-fg">{c.name}</h3>
                      <p className="mt-1 line-clamp-1 text-sm text-muted">{c.tagline}</p>
                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.12em] text-muted">{tcm("from")}</div>
                          <div className="font-display text-lg font-semibold text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</div>
                        </div>
                        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">{c.typeCount} {tcm("types")}</span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Master plan teaser */}
        <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
          <Reveal>
            <div className="grid items-stretch gap-0 overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-surface shadow-[var(--shadow-soft)] lg:grid-cols-2">
              <div className="relative min-h-[260px] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={MASTERPLAN_IMG} alt="" aria-hidden className="h-full w-full object-cover" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-12">
                <span className="eyebrow">{t("locationTitle")}</span>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-fg">{t("masterPlanTeaserTitle")}</h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{t("masterPlanTeaserDesc")}</p>
                <Link href="/master-plan" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-fg transition hover:border-accent/50 hover:text-accent-text">
                  {t("ctaMasterPlan")} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Facilities */}
        <section className="border-t border-border bg-surface-2/40">
          <div className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <span className="eyebrow">{t("facilitiesEyebrow")}</span>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{t("facilitiesTitle")}</h2>
              </div>
              <Link href="/facilities" className="link-line inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                {tcm("viewAll")} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {homeFacilities.map((f, i) => {
                const span = i === 0 ? "sm:col-span-2 lg:col-span-2" : "";
                return (
                  <Reveal key={f.id} className={span} delay={(i % 3) * 0.05}>
                    <Link
                      href={`/facilities/${f.slug}`}
                      className="group relative flex h-full min-h-[220px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2 shadow-[var(--shadow-soft)]"
                    >
                      {f.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.imageUrl}
                          alt={f.name}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-surface-2" />
                      )}
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                      <div className="relative p-5">
                        <h3 className="font-display text-xl font-semibold text-white">{f.name}</h3>
                        <p className="mt-1 line-clamp-1 text-sm text-white/75">{f.description}</p>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white/90">
                          {tcm("detail")} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Location + Insights */}
        <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="card-luxe h-full rounded-[var(--radius-lg)] p-8">
                <span className="eyebrow">{t("locationTitle")}</span>
                <h2 className="mt-3 font-display text-2xl font-semibold text-fg">{t("locationTitle")}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t("locationDesc")}</p>
                <Link href="/location" className="link-line mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                  {tcm("detail")} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="card-luxe h-full rounded-[var(--radius-lg)] p-8">
                <span className="eyebrow">{t("insightsTitle")}</span>
                <h2 className="mt-3 font-display text-2xl font-semibold text-fg">{t("insightsTitle")}</h2>
                <ul className="mt-4 divide-y divide-border">
                  {articles.slice(0, 3).map((a) => (
                    <li key={a.id} className="py-2.5">
                      <Link href={`/insights/${a.slug}`} className="link-line text-sm text-fg hover:text-accent-text">{a.title}</Link>
                    </li>
                  ))}
                </ul>
                <Link href="/insights" className="link-line mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                  {tcm("viewAll")} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Testimonials */}
        {testimonials.length > 0 ? (
          <section className="border-t border-border bg-surface-2/40">
            <div className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
              <Reveal className="max-w-xl">
                <span className="eyebrow">{t("testimonialsEyebrow")}</span>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{t("testimonialsTitle")}</h2>
              </Reveal>
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {testimonials.slice(0, 3).map((tm, i) => (
                  <Reveal key={tm.id} delay={i * 0.06}>
                    <TestimonialCard quote={tm.quote} author={tm.author} role={tm.role} rating={tm.rating} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ */}
        {faqs.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-6">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <Reveal>
                <span className="eyebrow">FAQ</span>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{t("faqTitle")}</h2>
                <Link href="/faq" className="link-line mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                  {tcm("viewAll")} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
              <div className="space-y-3">
                {faqs.slice(0, 3).map((f, i) => (
                  <Reveal key={f.id} delay={i * 0.05}>
                    <details className="group rounded-[var(--radius-md)] border border-border bg-surface px-5 py-4 shadow-[var(--shadow-soft)]">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-fg">
                        {f.question}
                        <span className="text-accent-text transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                      </summary>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">{f.answer}</p>
                    </details>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Final CTA */}
        <section className="mx-auto max-w-[1200px] px-4 pb-24 md:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-primary px-6 py-16 text-center shadow-[var(--shadow-lift)] md:py-20">
              <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ background: "radial-gradient(circle at 50% -10%, oklch(0.8 0.1 78), transparent 55%)" }} />
              <span className="eyebrow relative !text-primary-foreground/70">{t("ctaBook")}</span>
              <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold leading-snug text-primary-foreground sm:text-4xl">{t("ctaTitle")}</h2>
              <p className="relative mx-auto mt-3 max-w-lg text-sm text-primary-foreground/80">{t("ctaDesc")}</p>
              <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/book" className="inline-flex items-center gap-2 rounded-full bg-primary-foreground px-6 py-3.5 text-sm font-semibold text-primary transition hover:opacity-90">
                  {t("ctaBook")} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/clusters" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/40 px-6 py-3.5 text-sm font-medium text-primary-foreground transition hover:bg-primary-foreground/10">
                  {t("ctaExplore")}
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pillar blocks - deliberately varied compositions (no uniform grid). */
/* ------------------------------------------------------------------ */

type Pillar = (typeof PILLARS)[number];

/** Full-bleed hero image with overlaid eyebrow icon + copy (used for wide slots). */
function PillarFeature({ pillar, desc, imgUrl }: { pillar: Pillar; desc: string; imgUrl: string }) {
  const Icon = pillar.icon;
  return (
    <article className="relative flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-surface-2 shadow-[var(--shadow-soft)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgUrl} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
      <div className="relative p-6">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
        </span>
      </div>
      <div className="relative p-6 md:p-8">
        <h3 className="font-display text-2xl font-semibold text-white md:text-3xl">{pillar.title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80">{desc}</p>
      </div>
    </article>
  );
}

/** Tall portrait image card (copy anchored bottom). */
function PillarTall({ pillar, desc, imgUrl }: { pillar: Pillar; desc: string; imgUrl: string }) {
  const Icon = pillar.icon;
  return (
    <article className="relative flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-surface-2 shadow-[var(--shadow-soft)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgUrl} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <div className="relative p-6">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="mt-4 font-display text-2xl font-semibold text-white">{pillar.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-white/80">{desc}</p>
      </div>
    </article>
  );
}

/** Text-first card (icon chip + copy) with a narrow image band beneath. */
function PillarText({ pillar, desc, imgUrl }: { pillar: Pillar; desc: string; imgUrl: string }) {
  const Icon = pillar.icon;
  return (
    <article className="card-luxe flex h-full flex-col overflow-hidden rounded-[var(--radius-2xl)]">
      <div className="p-7">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/10 text-accent-text ring-1 ring-accent/20">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="mt-5 font-display text-2xl font-semibold text-fg">{pillar.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{desc}</p>
      </div>
      <div className="relative mt-auto h-32 overflow-hidden bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgUrl} alt="" aria-hidden loading="lazy" className="h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
      </div>
    </article>
  );
}
