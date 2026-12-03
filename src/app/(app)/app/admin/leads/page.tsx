import { requireRole } from "@/lib/auth/session";
import { listAllLeads, listAgents } from "@/lib/services/crm";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { AssignSelect } from "./assign-select";

export const metadata = { title: "Kelola Prospek" };

const TONE: Record<string, string> = {
  new: "border-info/30 bg-info/10 text-info",
  contacted: "border-warning/30 bg-warning/10 text-warning",
  visit_scheduled: "border-primary/30 bg-primary/10 text-primary",
  negotiating: "border-accent/40 bg-accent/10 text-accent-foreground",
  won: "border-success/30 bg-success/10 text-success",
  lost: "border-danger/30 bg-danger/10 text-danger",
};

export default async function AdminLeadsPage() {
  await requireRole("admin");
  const [leads, agents] = await Promise.all([listAllLeads(), listAgents()]);

  return (
    <div>
      <PageHeader title="Kelola Prospek" description="Pantau & tugaskan prospek ke agent." />
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Kode</th>
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Sumber</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Agent</th>
              <th className="px-4 py-3 font-medium">Tugaskan</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">Belum ada prospek.</td></tr>
            ) : (
              leads.map((l) => (
                <tr key={l.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-fg">{l.code}</td>
                  <td className="px-4 py-3 text-fg">{l.name}<div className="text-xs text-muted">{l.email}</div></td>
                  <td className="px-4 py-3 text-muted">{l.source}</td>
                  <td className="px-4 py-3"><span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE[l.status] ?? ""}`}>{LEAD_STATUS_LABELS[l.status as LeadStatus]}</span></td>
                  <td className="px-4 py-3 text-muted">{l.agentName ?? "—"}</td>
                  <td className="px-4 py-3"><AssignSelect leadId={l.id} agentId={l.assignedAgentId} agents={agents} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
