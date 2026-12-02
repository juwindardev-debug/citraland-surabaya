import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { getHouseTypeRow, listAllClusters } from "@/lib/services/admin-catalog";
import { updateHouseTypeAction } from "@/lib/actions/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { HouseTypeForm } from "../../house-type-form";

export const metadata = { title: "Edit Tipe" };

export default async function EditHouseTypePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("admin");
  const [t, clusters] = await Promise.all([getHouseTypeRow(id), listAllClusters()]);
  if (!t) notFound();

  const action = updateHouseTypeAction.bind(null, t.id);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit Tipe" description={t.name} actions={<Link href="/app/admin/types" className="text-sm text-muted hover:text-fg">← Kembali</Link>} />
      <Card>
        <HouseTypeForm
          action={action}
          clusters={clusters}
          submitLabel="Simpan perubahan"
          defaults={{
            clusterId: t.clusterId,
            name: t.name,
            bedrooms: t.bedrooms,
            bathrooms: t.bathrooms,
            landAreaM2: t.landAreaM2,
            buildAreaM2: t.buildAreaM2,
            floors: t.floors,
            priceFromIdr: t.priceFromIdr,
            floorPlanUrl: t.floorPlanUrl ?? "",
            description: t.description ?? "",
            isActive: t.isActive,
          }}
        />
      </Card>
    </div>
  );
}
