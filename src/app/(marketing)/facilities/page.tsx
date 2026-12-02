import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listFacilities } from "@/lib/services/content";

export const metadata = { title: "Fasilitas" };

export default async function FacilitiesPage() {
  const items = await listFacilities();
  // group by category preserving order
  const groups = new Map<string, typeof items>();
  for (const f of items) {
    const arr = groups.get(f.category) ?? [];
    arr.push(f);
    groups.set(f.category, arr);
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Fasilitas</h1>
          <p className="mt-2 text-muted">
            {items.length} kategori fasilitas kawasan — dari kesehatan hingga rekreasi. (Data ilustrasi/demo.)
          </p>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted">Belum ada fasilitas.</p>
        ) : (
          <div className="space-y-10">
            {[...groups.entries()].map(([category, list]) => (
              <section key={category}>
                <h2 className="mb-4 font-display text-xl font-semibold text-fg">{category}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((f) => (
                    <Link
                      key={f.id}
                      href={`/facilities/${f.slug}`}
                      className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-colors hover:border-accent/50"
                    >
                      <div className="aspect-[16/9] overflow-hidden bg-surface-2">
                        {f.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={f.imageUrl} alt={f.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="grid h-full place-items-center font-display text-2xl text-accent-text">{f.name.charAt(0)}</div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium text-fg">{f.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-muted">{f.description}</p>
                        <p className="mt-2 text-xs text-accent-text">{f.clusterCount} cluster terkait</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
