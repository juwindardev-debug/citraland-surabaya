import { requireAgent } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Dashboard Agent" };

export default async function AgentDashboardPage() {
  const { session, agent } = await requireAgent();
  return (
    <div>
      <PageHeader
        title="Dashboard Agent"
        description={`Selamat datang, ${session.user.name ?? "Agent"}${agent.title ? ` · ${agent.title}` : ""}. Pipeline prospek hadir pada M5.`}
      />
      <Card>
        <p className="text-sm text-muted">
          CRM pipeline (new → contacted → visit_scheduled → negotiating → won/lost), catatan tindak
          lanjut, dan kalender kunjungan dibangun pada M5.
        </p>
      </Card>
    </div>
  );
}
