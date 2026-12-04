import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listMasterPlanClusters } from "@/lib/services/catalog";
import { listMasterplanFacilities } from "@/lib/services/content";
import { MasterPlanMap } from "./master-plan-map";

export const metadata = { title: "Master Plan" };

export default async function MasterPlanPage() {
  const [clusters, facilities] = await Promise.all([listMasterPlanClusters(), listMasterplanFacilities()]);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="eyebrow">Jelajahi kawasan</span>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">Master Plan</h1>
          <p className="mt-2 text-muted">
            Jelajahi tata letak kawasan — cluster, fasilitas, dan akses. Pilih penanda untuk melihat ringkasan. (Peta skematik konseptual — ilustrasi/demo.)
          </p>
        </div>
        {clusters.length === 0 ? (
          <p className="text-sm text-muted">Belum ada cluster terpublikasi.</p>
        ) : (
          <MasterPlanMap clusters={clusters} facilities={facilities} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
