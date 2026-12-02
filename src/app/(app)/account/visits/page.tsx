import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Kunjungan Saya" };

export default async function AccountVisitsPage() {
  await requireUser("/account/visits");
  return (
    <div>
      <PageHeader title="Kunjungan Saya" description="Jadwal kunjungan lokasi Anda." />
      <Card>
        <p className="text-sm text-muted">Fitur kunjungan (booking, reschedule, cancel) dibangun pada M4.</p>
      </Card>
    </div>
  );
}
