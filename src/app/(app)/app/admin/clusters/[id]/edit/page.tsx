import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { getClusterRow } from "@/lib/services/admin-catalog";
import { updateClusterAction } from "@/lib/actions/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { ClusterForm } from "../../cluster-form";

export const metadata = { title: "Edit Cluster" };

export default async function EditClusterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("admin");
  const c = await getClusterRow(id);
  if (!c) notFound();

  const action = updateClusterAction.bind(null, c.id);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit Cluster" description={c.name} actions={<Link href="/app/admin/clusters" className="text-sm text-muted hover:text-fg">← Kembali</Link>} />
      <Card>
        <ClusterForm
          action={action}
          submitLabel="Simpan perubahan"
          defaults={{
            name: c.name,
            tagline: c.tagline ?? "",
            description: c.description ?? "",
            status: c.status,
            locationNote: c.locationNote ?? "",
            heroImageUrl: c.heroImageUrl ?? "",
            priceFromIdr: c.priceFromIdr,
            mapX: c.mapX ?? "",
            mapY: c.mapY ?? "",
            isPublished: c.isPublished,
          }}
        />
      </Card>
    </div>
  );
}
