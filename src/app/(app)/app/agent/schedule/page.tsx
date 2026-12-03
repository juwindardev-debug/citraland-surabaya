import { requireAgent } from "@/lib/auth/session";
import { listAgentVisitsForDay } from "@/lib/services/crm";
import { formatSlotWib } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { VisitActions } from "../leads/[id]/visit-actions";
import { DateNav } from "./date-nav";

export const metadata = { title: "Jadwal Kunjungan" };

export default async function AgentSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { agent } = await requireAgent();
  const sp = await searchParams;
  const day = sp.date ? new Date(`${sp.date}T00:00:00Z`) : new Date();
  const valid = !Number.isNaN(day.getTime());
  const useDay = valid ? day : new Date();
  const visits = await listAgentVisitsForDay(agent.id, useDay);
  const dateStr = useDay.toISOString().slice(0, 10);

  const prev = new Date(useDay); prev.setUTCDate(prev.getUTCDate() - 1);
  const next = new Date(useDay); next.setUTCDate(next.getUTCDate() + 1);

  return (
    <div>
      <PageHeader title="Jadwal Kunjungan" description="Tampilan harian kunjungan yang ditugaskan kepada Anda." />

      <div className="mb-4 flex items-center gap-2 text-sm">
        <a href={`/app/agent/schedule?date=${prev.toISOString().slice(0, 10)}`} className="rounded-full border border-border-strong px-3 py-1 hover:bg-surface">← Sebelumnya</a>
        <DateNav value={dateStr} />
        <a href={`/app/agent/schedule?date=${next.toISOString().slice(0, 10)}`} className="rounded-full border border-border-strong px-3 py-1 hover:bg-surface">Berikutnya →</a>
        <span className="text-muted">· {dateStr}</span>
      </div>

      {visits.length === 0 ? (
        <Card><p className="text-sm text-muted">Tidak ada kunjungan pada tanggal ini.</p></Card>
      ) : (
        <div className="space-y-2">
          {visits.map((v) => (
            <Card key={v.visitId} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-fg">{formatSlotWib(v.startsAt, v.endsAt)}</div>
                <div className="text-xs text-muted">{v.leadName} · {v.leadCode}{v.locationNote ? ` · ${v.locationNote}` : ""}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted">{v.visitStatus}</span>
                <VisitActions visitId={v.visitId} status={v.visitStatus} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
