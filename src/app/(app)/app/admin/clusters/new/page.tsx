import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { createClusterAction } from "@/lib/actions/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { ClusterForm } from "../cluster-form";

export const metadata = { title: "Cluster Baru" };

export default async function NewClusterPage() {
  await requireRole("admin");
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Cluster Baru" actions={<Link href="/app/admin/clusters" className="text-sm text-muted hover:text-fg">← Kembali</Link>} />
      <Card>
        <ClusterForm action={createClusterAction} submitLabel="Simpan cluster" />
      </Card>
    </div>
  );
}
