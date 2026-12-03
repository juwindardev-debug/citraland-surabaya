import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listCustomerVisits } from "@/lib/services/booking";
import { formatSlotWib } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { CancelVisitButton } from "./cancel-visit-button";

export const metadata = { title: "Kunjungan Saya" };

const STATUS: Record<string, { label: string; cls: string }> = {
  scheduled: { label: "Dijadwalkan", cls: "border-info/30 bg-info/10 text-info" },
  confirmed: { label: "Terkonfirmasi", cls: "border-success/30 bg-success/10 text-success" },
  completed: { label: "Selesai", cls: "border-border-strong text-muted" },
  cancelled: { label: "Dibatalkan", cls: "border-danger/30 bg-danger/10 text-danger" },
};

export default async function AccountVisitsPage() {
  const session = await requireUser("/account/visits");
  const visits = await listCustomerVisits(session.user.id);

  return (
    <div>
      <PageHeader
        title="Kunjungan Saya"
        description="Jadwal kunjungan lokasi Anda."
        actions={<Link href="/book" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">Book a Visit</Link>}
      />
      {visits.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            Belum ada kunjungan.{" "}
            <Link href="/book" className="text-accent-text hover:underline">Jadwalkan kunjungan</Link>.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {visits.map((v) => {
            const s = STATUS[v.status] ?? STATUS.scheduled;
            const active = v.status === "scheduled" || v.status === "confirmed";
            return (
              <Card key={v.visitId} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-fg">{v.leadCode}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs ${s.cls}`}>{s.label}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{v.startsAt ? formatSlotWib(new Date(v.startsAt), new Date(v.endsAt)) : "—"}</p>
                </div>
                {active ? <CancelVisitButton visitId={v.visitId} /> : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
