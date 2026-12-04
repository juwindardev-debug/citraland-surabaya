import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { getVisitByGuestToken, listUpcomingSlots } from "@/lib/services/booking";
import { formatSlotWib, visitStatusLabel } from "@/lib/domain/lead";
import { GuestManage } from "./guest-manage";

export const metadata = { title: "Kelola Kunjungan", robots: { index: false, follow: false } };

export default async function BookingManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await getVisitByGuestToken(token);
  if (!view) notFound();

  const slots = view.status === "scheduled" || view.status === "confirmed" ? await listUpcomingSlots() : [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[680px] px-4 py-10 md:px-6">
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-wide text-accent-text">Kunjungan Anda</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-fg">Referensi {view.leadCode}</h1>
          <p className="mt-1 text-sm text-muted">Halo {view.leadName}, kelola jadwal kunjungan Anda di bawah.</p>

          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Jadwal</dt><dd className="text-fg">{view.startsAt ? formatSlotWib(new Date(view.startsAt), new Date(view.endsAt)) : "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Status</dt><dd className="text-fg">{visitStatusLabel(view.status, view.rescheduledAt)}</dd></div>
            {view.locationNote ? <div className="flex justify-between"><dt className="text-muted">Lokasi</dt><dd className="text-fg">{view.locationNote}</dd></div> : null}
          </dl>

          <div className="mt-6 border-t border-border pt-5">
            <GuestManage
              token={token}
              visitId={view.visitId}
              status={view.status}
              slots={slots.map((s) => ({ id: s.id, startsAt: s.startsAt.toISOString(), endsAt: s.endsAt.toISOString(), remaining: s.remaining }))}
            />
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          Simpan tautan halaman ini — ini akses aman ke kunjungan Anda. <Link href="/clusters" className="text-accent-text hover:underline">Kembali ke katalog</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
