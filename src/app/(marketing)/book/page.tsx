import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listUpcomingSlots } from "@/lib/services/booking";
import { BookingFlow } from "./booking-flow";

export const metadata = { title: "Book a Visit" };

export default async function BookPage() {
  const slots = await listUpcomingSlots();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[760px] px-4 py-10 md:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Book a Site Visit</h1>
        <p className="mt-2 text-muted">Pilih jadwal kunjungan lokasi. Slot berkapasitas terbatas. (Data ilustrasi/demo.)</p>
        <div className="mt-6 rounded-[var(--radius-lg)] border border-border bg-surface p-6">
          <BookingFlow
            slots={slots.map((s) => ({
              id: s.id,
              startsAt: s.startsAt.toISOString(),
              endsAt: s.endsAt.toISOString(),
              remaining: s.remaining,
              locationNote: s.locationNote,
            }))}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
