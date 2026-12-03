import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { getAdminAnalytics } from "@/lib/services/crm";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LeadsBySourceChartLazy, LeadsOverTimeChartLazy } from "@/components/admin/analytics-charts-lazy";

export const metadata = { title: "Analitik Admin" };

function fmtMs(ms: number | null): string {
  if (ms == null) return "—";
  const h = ms / 3_600_000;
  if (h < 1) return `${Math.round(ms / 60_000)} mnt`;
  if (h < 24) return `${h.toFixed(1)} jam`;
  return `${(h / 24).toFixed(1)} hari`;
}

export default async function AdminDashboardPage() {
  await requireRole("admin");
  const a = await getAdminAnalytics(30);

  const statusOrder: LeadStatus[] = ["new", "contacted", "visit_scheduled", "negotiating", "won", "lost"];
  const sourceData = Object.entries(a.bySource).map(([source, count]) => ({ source, count })).sort((x, y) => y.count - x.count);

  return (
    <div>
      <PageHeader
        title="Dashboard Admin"
        description="Funnel & operasional prospek."
        actions={<Link href="/app/admin/leads" className="rounded-full border border-border-strong px-4 py-2 text-sm hover:bg-surface">Kelola Prospek</Link>}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card><div className="text-xs text-muted">Total prospek</div><div className="mt-1 font-display text-2xl font-semibold text-fg tabular-nums">{a.funnel.total}</div></Card>
        <Card><div className="text-xs text-muted">Lead → Visit</div><div className="mt-1 font-display text-2xl font-semibold text-fg tabular-nums">{a.funnel.leadToVisitPct}%</div></Card>
        <Card><div className="text-xs text-muted">Visit → Won</div><div className="mt-1 font-display text-2xl font-semibold text-fg tabular-nums">{a.funnel.visitToWonPct}%</div></Card>
        <Card><div className="text-xs text-muted">Lead → Won</div><div className="mt-1 font-display text-2xl font-semibold text-fg tabular-nums">{a.funnel.leadToWonPct}%</div></Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display text-lg font-semibold text-fg">Lead per Sumber</h2>
          <LeadsBySourceChartLazy data={sourceData} />
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-lg font-semibold text-fg">Lead per Hari (30 hari)</h2>
          <LeadsOverTimeChartLazy data={a.series} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display text-lg font-semibold text-fg">Status Prospek</h2>
          <ul className="space-y-1 text-sm">
            {statusOrder.map((s) => (
              <li key={s} className="flex justify-between border-b border-border/60 py-1 last:border-0">
                <span className="text-muted">{LEAD_STATUS_LABELS[s]}</span>
                <span className="text-fg tabular-nums">{a.byStatus[s] ?? 0}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between text-sm">
            <span className="text-muted">Avg respons</span><span className="text-fg">{fmtMs(a.avgResponseMs)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Prospek stagnan (&gt;7 hari)</span><span className="text-fg tabular-nums">{a.staleCount}</span>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 font-display text-lg font-semibold text-fg">Performa Agent</h2>
          {a.agentPerf.length === 0 ? (
            <p className="text-sm text-muted">Belum ada data agent.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="py-2 font-medium">Agent</th>
                    <th className="py-2 font-medium">Leads</th>
                    <th className="py-2 font-medium">Visit</th>
                    <th className="py-2 font-medium">Won</th>
                    <th className="py-2 font-medium">Win%</th>
                  </tr>
                </thead>
                <tbody>
                  {a.agentPerf.map((p) => (
                    <tr key={p.agentId} className="border-b border-border/60 last:border-0">
                      <td className="py-2 text-fg">{p.name}</td>
                      <td className="py-2 text-muted tabular-nums">{p.leads}</td>
                      <td className="py-2 text-muted tabular-nums">{p.visits}</td>
                      <td className="py-2 text-muted tabular-nums">{p.won}</td>
                      <td className="py-2 text-fg tabular-nums">{p.winRatePct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
