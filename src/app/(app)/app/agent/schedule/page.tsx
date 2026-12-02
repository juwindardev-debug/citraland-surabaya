import { requireAgent } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Jadwal Kunjungan" };

export default async function AgentSchedulePage() {
  await requireAgent();
  return (
    <div>
      <PageHeader title="Jadwal Kunjungan" description="Kalender kunjungan (day view)." />
      <Card>
        <p className="text-sm text-muted">Kalender kunjungan & konfirmasi/penyelesaian dibangun pada M5.</p>
      </Card>
    </div>
  );
}
