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

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Insights</h1>
            <p className="mt-1 text-muted">Berita &amp; promo (konten ilustrasi/demo).</p>
          </div>
          <div className="flex gap-2">
            <Link href="/insights" className={`rounded-full border px-3 py-1 text-sm ${!category ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg"}`}>Semua</Link>
            <Link href="/insights?category=news" className={`rounded-full border px-3 py-1 text-sm ${category === "news" ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg"}`}>Berita</Link>
            <Link href="/insights?category=promo" className={`rounded-full border px-3 py-1 text-sm ${category === "promo" ? "border-primary/50 bg-primary/10 text-primary" : "border-border-strong text-muted hover:text-fg"}`}>Promo</Link>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted">Belum ada artikel.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => {
              const c = CATEGORY[a.category] ?? CATEGORY.news;
              return (
                <Link key={a.id} href={`/insights/${a.slug}`} className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-accent/50">
                  <div className="aspect-[16/9] overflow-hidden bg-surface-2">
                    {a.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.coverUrl} alt={a.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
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
        )}
      </main>
      <SiteFooter />
    </>
  );
}
