import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listFacilities } from "@/lib/services/content";
import { FacilityExplorer } from "@/components/facilities/facility-explorer";

export const metadata = { title: "Fasilitas" };

export default async function FacilitiesPage() {
  const items = await listFacilities();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="eyebrow">Hidup di dalam kawasan</span>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">Fasilitas</h1>
          <p className="mt-2 text-muted">
            {items.length} kategori fasilitas kawasan &mdash; dari kesehatan hingga rekreasi. Jelajahi per kategori. (Data ilustrasi/demo.)
          </p>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted">Belum ada fasilitas.</p>
        ) : (
          <FacilityExplorer items={items} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
