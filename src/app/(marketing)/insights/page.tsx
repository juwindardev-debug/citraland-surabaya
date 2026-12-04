import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listArticles } from "@/lib/services/content";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export const metadata = { title: "Insights" };

const CATEGORY: Record<string, { label: string; cls: string }> = {
  news: { label: "Berita", cls: "border-info/30 bg-info/10 text-info" },
  promo: { label: "Promo", cls: "border-accent/40 bg-accent/10 text-accent-foreground" },
};

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const catRaw = Array.isArray(sp.category) ? sp.category[0] : sp.category;
  const category = catRaw === "news" || catRaw === "promo" ? catRaw : undefined;
  const items = await listArticles(category);

  const featured = items[0];
  const rest = items.slice(1);

  const pill = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${active ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg"}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">Editorial</span>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">Insights</h1>
            <p className="mt-1 text-muted">Berita &amp; promo seputar kawasan (konten ilustrasi/demo).</p>
          </div>
          <div className="flex gap-2">
            <Link href="/insights" className={pill(!category)}>Semua</Link>
            <Link href="/insights?category=news" className={pill(category === "news")}>Berita</Link>
            <Link href="/insights?category=promo" className={pill(category === "promo")}>Promo</Link>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted">Belum ada artikel.</p>
        ) : (
          <>
            {/* Featured article — large editorial hero card */}
            <Link
              href={`/insights/${featured.slug}`}
              className="group grid overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-surface shadow-[var(--shadow-soft)] transition hover:border-accent/40 hover:shadow-[var(--shadow-lift)] lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-2 lg:aspect-auto">
                {featured.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={featured.coverUrl} alt={featured.title} className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]" />
                ) : null}
                <span className={`absolute left-4 top-4 rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur-sm ${(CATEGORY[featured.category] ?? CATEGORY.news).cls}`}>
                  {(CATEGORY[featured.category] ?? CATEGORY.news).label}
                </span>
              </div>
              <div className="flex flex-col justify-center p-8 md:p-10">
                <span className="eyebrow">Sorotan</span>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-fg">{featured.title}</h2>
                {featured.excerpt ? <p className="mt-3 text-muted">{featured.excerpt}</p> : null}
                {featured.publishedAt ? <p className="mt-5 text-xs text-muted">{format(featured.publishedAt, "d MMMM yyyy", { locale: localeId })}</p> : null}
                <span className="link-line mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-accent-text">Baca selengkapnya →</span>
              </div>
            </Link>

            {/* Grid of the rest */}
            {rest.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => {
                  const c = CATEGORY[a.category] ?? CATEGORY.news;
                  return (
                    <Link key={a.id} href={`/insights/${a.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                      <div className="aspect-[16/9] overflow-hidden bg-surface-2">
                        {a.coverUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.coverUrl} alt={a.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        ) : null}
                      </div>
                      <div className="p-5">
                        <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${c.cls}`}>{c.label}</span>
                        <h2 className="mt-2 font-display text-lg font-semibold text-fg">{a.title}</h2>
                        {a.excerpt ? <p className="mt-1 line-clamp-2 text-sm text-muted">{a.excerpt}</p> : null}
                        {a.publishedAt ? <p className="mt-3 text-xs text-muted">{format(a.publishedAt, "d MMM yyyy", { locale: localeId })}</p> : null}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
