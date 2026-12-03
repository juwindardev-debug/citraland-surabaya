import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAgent } from "@/lib/auth/session";
import { getLeadDetail } from "@/lib/services/crm";
import { LEAD_STATUS_LABELS, formatSlotWib, type LeadStatus } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LeadStatusActions } from "./lead-status-actions";
import { LeadNoteForm } from "./lead-note-form";
import { VisitActions } from "./visit-actions";

export const metadata = { title: "Detail Prospek" };

export default async function AgentLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, agent } = await requireAgent();
  const lead = await getLeadDetail(id, { agentId: session.user.role === "admin" ? undefined : agent.id });
  if (!lead) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/agent" className="text-sm text-muted hover:text-fg">← Prospek</Link>
      <PageHeader
        title={`${lead.name} · ${lead.code}`}
        description={`Status: ${LEAD_STATUS_LABELS[lead.status as LeadStatus]} · Sumber: ${lead.source}`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-display text-base font-semibold text-fg">Kontak</h2>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Telepon</dt><dd className="text-fg">{lead.phone}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Email</dt><dd className="text-fg">{lead.email}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Kota</dt><dd className="text-fg">{lead.city ?? "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Cluster</dt><dd className="text-fg">{lead.clusterName ?? "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">UTM</dt><dd className="text-fg">{lead.utm.source ?? "—"}/{lead.utm.medium ?? "—"}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="mb-2 font-display text-base font-semibold text-fg">Ubah Status</h2>
          <LeadStatusActions leadId={lead.id} status={lead.status as LeadStatus} />
          {lead.message ? <p className="mt-3 text-sm text-muted">“{lead.message}”</p> : null}
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-3 font-display text-base font-semibold text-fg">Kunjungan</h2>
        {lead.visits.length === 0 ? (
          <p className="text-sm text-muted">Belum ada kunjungan.</p>
        ) : (
          <ul className="space-y-2">
            {lead.visits.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2 text-sm">
                <span className="text-fg">{formatSlotWib(v.startsAt, v.endsAt)}</span>
                <span className="text-xs text-muted">{v.status}</span>
                <VisitActions visitId={v.id} status={v.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 font-display text-base font-semibold text-fg">Riwayat &amp; Catatan</h2>
        <ul className="space-y-2">
          {lead.history.map((h) => (
            <li key={h.id} className="text-sm">
              <span className="text-muted">{new Date(h.changedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</span>{" "}
              <span className="text-fg">{h.oldStatus ?? "—"} → {h.newStatus}</span>
              {h.note ? <span className="text-muted"> · {h.note}</span> : null}
            </li>
          ))}
          {lead.history.length === 0 ? <li className="text-sm text-muted">Belum ada riwayat.</li> : null}
        </ul>
        <div className="mt-4">
          <LeadNoteForm leadId={lead.id} />
        </div>
      </Card>
    </div>
  );
}
