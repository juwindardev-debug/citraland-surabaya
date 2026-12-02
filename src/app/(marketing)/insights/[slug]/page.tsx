import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getArticleBySlug } from "@/lib/services/content";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  return { title: a ? a.title : "Insights" };
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();

  return (
    <>
      <SiteHeader />
      <article className="mx-auto max-w-[760px] px-4 py-10 md:px-6">
        <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/insights" className="hover:text-fg">Insights</Link> / <span className="text-fg">{a.title}</span>
        </nav>
        <span className="text-xs uppercase tracking-wide text-accent-text">{a.category === "promo" ? "Promo" : "Berita"}</span>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{a.title}</h1>
        {a.publishedAt ? <p className="mt-2 text-sm text-muted">{format(a.publishedAt, "d MMMM yyyy", { locale: localeId })}</p> : null}
        {a.coverUrl ? (
          <div className="mt-6 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.coverUrl} alt={a.title} className="aspect-[16/9] w-full object-cover" />
          </div>
        ) : null}
        {a.excerpt ? <p className="mt-6 text-lg text-fg">{a.excerpt}</p> : null}
        <div className="mt-4 whitespace-pre-line leading-relaxed text-muted">{a.body}</div>
        <p className="mt-8 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 text-xs text-muted">
          Konten ilustrasi/demo — bukan berita atau penawaran resmi.
        </p>
      </article>
      <SiteFooter />
    </>
  );
}
