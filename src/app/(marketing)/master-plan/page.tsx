import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listMasterPlanClusters } from "@/lib/services/catalog";
import { MasterPlanMap } from "./master-plan-map";

export const metadata = { title: "Master Plan" };

export default async function MasterPlanPage() {
  const clusters = await listMasterPlanClusters();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Master Plan</h1>
          <p className="mt-2 text-muted">
            Jelajahi tata letak kawasan. Klik cluster untuk melihat ringkasan. (Peta skematik — ilustrasi/demo.)
          </p>
        </div>
        {clusters.length === 0 ? (
          <p className="text-sm text-muted">Belum ada cluster terpublikasi.</p>
        ) : (
          <MasterPlanMap clusters={clusters} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
