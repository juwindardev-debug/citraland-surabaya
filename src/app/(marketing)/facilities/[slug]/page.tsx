import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getFacilityBySlug } from "@/lib/services/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await getFacilityBySlug(slug);
  return { title: f ? f.name : "Fasilitas" };
}

export default async function FacilityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await getFacilityBySlug(slug);
  if (!f) notFound();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[900px] px-4 py-10 md:px-6">
        <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/facilities" className="hover:text-fg">Fasilitas</Link> / <span className="text-fg">{f.name}</span>
        </nav>
        <span className="text-xs uppercase tracking-wide text-accent-text">{f.category}</span>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-fg">{f.name}</h1>
        {f.description ? <p className="mt-3 text-muted">{f.description}</p> : null}

        <h2 className="mt-8 font-display text-lg font-semibold text-fg">Cluster Terkait</h2>
        {f.clusters.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Belum ada cluster terkait.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {f.clusters.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
                <Link href={`/clusters/${c.slug}`} className="text-sm font-medium text-fg hover:text-accent-text">{c.name}</Link>
                {c.distanceNote ? <span className="text-xs text-muted">{c.distanceNote}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
