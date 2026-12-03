import Link from "next/link";
import { requireAgent } from "@/lib/auth/session";
import { listAgentLeads } from "@/lib/services/crm";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = { title: "Dashboard Agent" };

const STATUS_TONE: Record<string, string> = {
  new: "border-info/30 bg-info/10 text-info",
  contacted: "border-warning/30 bg-warning/10 text-warning",
  visit_scheduled: "border-primary/30 bg-primary/10 text-primary",
  negotiating: "border-accent/40 bg-accent/10 text-accent-foreground",
  won: "border-success/30 bg-success/10 text-success",
  lost: "border-danger/30 bg-danger/10 text-danger",
};

export default async function AgentDashboardPage() {
  const { session, agent } = await requireAgent();
  const leads = await listAgentLeads(agent.id);

  const counts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Prospek Saya"
        description={`Selamat datang, ${session.user.name ?? "Agent"}. Kelola prospek yang ditugaskan.`}
        actions={<Link href="/app/agent/schedule" className="rounded-full border border-border-strong px-4 py-2 text-sm hover:bg-surface">Jadwal Kunjungan</Link>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(["new", "contacted", "visit_scheduled", "negotiating", "won", "lost"] as LeadStatus[]).map((s) => (
          <div key={s} className="rounded-[var(--radius-lg)] border border-border bg-surface p-3">
            <div className="text-xs text-muted">{LEAD_STATUS_LABELS[s]}</div>
            <div className="mt-1 font-display text-xl font-semibold text-fg tabular-nums">{counts[s] ?? 0}</div>
          </div>
        ))}
      </div>

      {leads.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">Belum ada prospek ditugaskan.</div>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Cluster</th>
                <th className="px-4 py-3 font-medium">Sumber</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Kunjungan</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/app/agent/leads/${l.id}`} className="font-mono text-xs text-fg hover:text-accent-text">{l.code}</Link>
                  </td>
                  <td className="px-4 py-3 text-fg">{l.name}<div className="text-xs text-muted">{l.email}</div></td>
                  <td className="px-4 py-3 text-muted">{l.clusterName ?? "—"}</td>
                  <td className="px-4 py-3 text-muted">{l.source}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_TONE[l.status] ?? ""}`}>{LEAD_STATUS_LABELS[l.status as LeadStatus]}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{l.hasActiveVisit ? "Aktif" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
