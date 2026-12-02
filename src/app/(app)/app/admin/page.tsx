import { requireRole } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Analitik Admin" };

export default async function AdminDashboardPage() {
  await requireRole("admin");
  return (
    <div>
      <PageHeader title="Dashboard Admin" description="Analitik funnel & operasional." />
      <Card>
        <p className="text-sm text-muted">
          Funnel analytics (leads by source/status, konversi, agent performance) & CRUD konten
          dibangun pada M5.
        </p>
      </Card>
    </div>
  );
}
