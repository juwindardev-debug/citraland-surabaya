import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { listAllClusters } from "@/lib/services/admin-catalog";
import { createHouseTypeAction } from "@/lib/actions/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { HouseTypeForm } from "../house-type-form";

export const metadata = { title: "Tipe Baru" };

export default async function NewHouseTypePage() {
  await requireRole("admin");
  const clusters = await listAllClusters();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Tipe Baru" actions={<Link href="/app/admin/types" className="text-sm text-muted hover:text-fg">← Kembali</Link>} />
      <Card>
        <HouseTypeForm action={createHouseTypeAction} clusters={clusters} submitLabel="Simpan tipe" />
      </Card>
    </div>
  );
}
