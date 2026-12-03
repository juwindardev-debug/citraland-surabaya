import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listClusters, listMasterPlanClusters } from "@/lib/services/catalog";
import { listFacilities, listTestimonials, listFaqs, listArticles } from "@/lib/services/content";
import { formatIDR } from "@/lib/domain/money";
import { Reveal } from "@/components/landing/reveal";
import { ScrollFXMount } from "@/components/landing/scroll-fx-mount";
import { CountUp } from "@/components/landing/count-up";
import { Marquee } from "@/components/landing/marquee";
import { TestimonialCard } from "@/components/site/testimonial-card";

const HERO_IMG = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=2000&q=75";
const MARQUEE = ["Green", "Clean", "Modern", "Connected", "Master-planned", "Gated & Secure"];

const PILLARS = [
  { title: "Green", descId: "Lingkungan asri, taman, dan ruang terbuka hijau di seluruh kawasan.", descEn: "Leafy environment, parks and green open space across the township." },
  { title: "Clean", descId: "Infrastruktur bawah tanah & water treatment untuk kebersihan berkelanjutan.", descEn: "Underground infrastructure & water treatment for lasting cleanliness." },
  { title: "Modern", descId: "Desain kontemporer, smart home, dan tata kota masa depan.", descEn: "Contemporary design, smart home, and future-ready urban planning." },
  { title: "Connected", descId: "Akses tol & radial road, dekat pusat bisnis, pendidikan, dan kesehatan.", descEn: "Highway & radial road access, near business, education, and healthcare." },
];

export default async function HomePage() {
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const [featured, facilities, testimonials, faqs, articles, allClusters] = await Promise.all([
    listClusters({ q: "", status: null, minPriceIdr: null, maxPriceIdr: null, sort: "name", page: 1, pageSize: 3 }),
    listFacilities(),
    listTestimonials(),
    listFaqs(),
    listArticles(),
    listMasterPlanClusters(),
  ]);

  const stats = [
    { value: 2500, suffix: " Ha", label: t("statTotal") },
    { value: 1100, suffix: " Ha", label: t("statDeveloped") },
    { value: 13000, suffix: "+", label: t("statFamilies") },
    { value: allClusters.length, suffix: "", label: t("statClusters") },
  ];

  return (
    <>
      <ScrollFXMount />
      <SiteHeader />
      <main>
        <section className="relative min-h-[88vh] overflow-hidden border-b border-border">
          <div className="absolute inset-0" data-parallax="0.15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMG} alt="" aria-hidden className="animate-kenburns h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
          <div className="relative mx-auto flex min-h-[88vh] max-w-[1200px] flex-col justify-end px-4 py-20 md:px-6 md:py-28">
            <span className="w-fit rounded-full border border-white/40 px-4 py-1 text-xs uppercase tracking-[0.25em] text-white/90">{t("heroBadge")}</span>
            <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.03] tracking-tight text-white sm:text-6xl md:text-7xl">
              {t("heroTitleBefore")} <span className="text-brass-gradient">{t("heroTitleAccent")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-balance text-white/85">{t("heroSubtitle")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/clusters" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">{t("ctaExplore")}</Link>
              <Link href="/master-plan" className="rounded-full border border-white/50 px-6 py-3 text-sm font-medium text-white hover:bg-white/10">{t("ctaMasterPlan")}</Link>
              <Link href="/book" className="rounded-full border border-accent/60 bg-accent/20 px-6 py-3 text-sm font-medium text-white hover:bg-accent/30">{t("ctaBook")}</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-14 md:px-6">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4" data-reveal>
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-display text-3xl font-semibold text-fg sm:text-4xl"><CountUp to={s.value} suffix={s.suffix} /></div>
                <div className="mt-1 text-sm text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <Marquee items={MARQUEE} />

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
          <Reveal><h2 className="font-display text-3xl font-semibold tracking-tight text-fg">{t("pillarsTitle")}</h2></Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06}>
                <div className="h-full rounded-[var(--radius-lg)] border border-border bg-surface p-6">
                  <div className="font-display text-lg font-semibold text-accent-text">{p.title}</div>
                  <p className="mt-2 text-sm text-muted">{p.descId}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
          <Reveal className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">{t("featuredTitle")}</h2>
            <Link href="/clusters" className="text-sm text-accent-text hover:underline">{tc("viewAll")}</Link>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.items.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.06}>
                <Link href={`/clusters/${c.slug}`} className="group block overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-accent/50">
                  <div className="aspect-[4/3] overflow-hidden bg-surface-2">
                    {c.heroImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.heroImageUrl} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : null}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-semibold text-fg">{c.name}</h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">{c.tagline}</p>
                    <p className="mt-3 text-sm text-fg">{tc("from")} <span className="font-medium text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</span></p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
          <Reveal className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">{t("facilitiesTitle")}</h2>
            <Link href="/facilities" className="text-sm text-accent-text hover:underline">{tc("viewAll")}</Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facilities.slice(0, 8).map((f, i) => (
              <Reveal key={f.id} delay={(i % 4) * 0.05}>
                <Link href={`/facilities/${f.slug}`} className="block rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 text-sm text-fg hover:border-accent/50 hover:text-accent-text">{f.name}</Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[var(--radius-lg)] border border-border bg-surface p-6">
                <h2 className="font-display text-xl font-semibold text-fg">{t("locationTitle")}</h2>
                <p className="mt-2 text-sm text-muted">{t("locationDesc")}</p>
                <Link href="/location" className="mt-4 inline-block text-sm text-accent-text hover:underline">{tc("detail")} →</Link>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="h-full rounded-[var(--radius-lg)] border border-border bg-surface p-6">
                <h2 className="font-display text-xl font-semibold text-fg">{t("insightsTitle")}</h2>
                <ul className="mt-2 space-y-2 text-sm">
                  {articles.slice(0, 3).map((a) => (
                    <li key={a.id}><Link href={`/insights/${a.slug}`} className="text-fg hover:text-accent-text">{a.title}</Link></li>
                  ))}
                </ul>
                <Link href="/insights" className="mt-4 inline-block text-sm text-accent-text hover:underline">{tc("viewAll")} →</Link>
              </div>
            </Reveal>
          </div>
        </section>

        {testimonials.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
            <Reveal><h2 className="mb-6 font-display text-2xl font-semibold tracking-tight text-fg">{t("testimonialsTitle")}</h2></Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((tm, i) => (
                <Reveal key={tm.id} delay={i * 0.06}>
                  <TestimonialCard quote={tm.quote} author={tm.author} role={tm.role} rating={tm.rating} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}

        {faqs.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">{t("faqTitle")}</h2>
              <Link href="/faq" className="text-sm text-accent-text hover:underline">{tc("viewAll")}</Link>
            </div>
            <div className="mt-4 max-w-2xl space-y-2">
              {faqs.slice(0, 3).map((f) => (
                <div key={f.id} className="rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
                  <p className="text-sm font-medium text-fg">{f.question}</p>
                  <p className="mt-1 text-sm text-muted">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface px-6 py-14 text-center">
              <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25" style={{ background: "radial-gradient(circle at 50% 0%, oklch(0.66 0.10 70 / 0.4), transparent 60%)" }} />
              <h2 className="relative mx-auto max-w-2xl font-display text-2xl font-semibold leading-snug text-fg sm:text-3xl">{t("ctaTitle")}</h2>
              <p className="relative mt-3 text-sm text-muted">{t("ctaDesc")}</p>
              <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/book" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">{t("ctaBook")}</Link>
                <Link href="/clusters" className="rounded-full border border-border-strong px-6 py-3 text-sm font-medium text-fg hover:bg-surface-2">{t("ctaExplore")}</Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
