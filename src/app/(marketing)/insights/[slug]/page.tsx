import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getArticleBySlug, getRelatedArticles } from "@/lib/services/content";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  return {
    title: a ? a.title : "Insights",
    description: a?.excerpt ?? undefined,
  };
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();
  const related = await getRelatedArticles(a.id, a.category, 3);

  const paragraphs = (a.body ?? "").split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <SiteHeader />
      <article className="mx-auto max-w-[760px] px-4 py-10 md:px-6">
        <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/insights" className="hover:text-fg">Insights</Link> / <span className="text-fg">{a.title}</span>
        </nav>
        <span className="text-xs font-medium uppercase tracking-wide text-accent-text">{a.category === "promo" ? "Promo" : "Berita"}</span>
        <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-fg sm:text-4xl">{a.title}</h1>
        {a.publishedAt ? <p className="mt-3 text-sm text-muted">{format(a.publishedAt, "d MMMM yyyy", { locale: localeId })}</p> : null}

        {a.coverUrl ? (
          <div className="mt-6 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.coverUrl} alt={a.title} className="aspect-[16/9] w-full object-cover" />
          </div>
        ) : null}

        {a.excerpt ? <p className="mt-8 font-display text-xl leading-relaxed text-fg">{a.excerpt}</p> : null}

        {/* Reading layout — comfortable measure, generous leading */}
        <div className="mt-5 space-y-5 text-[1.05rem] leading-8 text-fg/90">
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => <p key={i}>{p}</p>)
          ) : (
            <p className="text-muted">Konten belum tersedia.</p>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
          <p className="text-xs text-muted">Konten ilustrasi/demo — bukan berita atau penawaran resmi.</p>
          <Link href="/insights" className="shrink-0 text-sm font-medium text-accent-text hover:underline">Semua artikel</Link>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mx-auto max-w-[1200px] px-4 pb-16 md:px-6">
          <h2 className="mb-5 border-t border-border pt-10 font-display text-2xl font-semibold text-fg">Artikel terkait</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} href={`/insights/${r.slug}`} className="lift group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-soft)] hover:border-accent/40">
                <div className="aspect-[16/9] overflow-hidden bg-surface-2">
                  {r.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.coverUrl} alt={r.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : null}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold text-fg">{r.title}</h3>
                  {r.excerpt ? <p className="mt-1 line-clamp-2 text-sm text-muted">{r.excerpt}</p> : null}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <SiteFooter />
    </>
  );
}
