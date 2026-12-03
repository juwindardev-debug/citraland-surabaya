import { getTranslations } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listUpcomingSlots } from "@/lib/services/booking";
import { BookingFlow } from "./booking-flow";

export const metadata = { title: "Book a Visit" };

export default async function BookPage() {
  const t = await getTranslations("book");
  const slots = await listUpcomingSlots();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[760px] px-4 py-12 md:px-6">
        <span className="eyebrow">CitraLand · Kunjungan</span>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("subtitle")}</p>
        <div className="card-luxe mt-7 rounded-[var(--radius-xl)] p-6 md:p-8">
          <BookingFlow
            slots={slots.map((s) => ({ id: s.id, startsAt: s.startsAt.toISOString(), endsAt: s.endsAt.toISOString(), remaining: s.remaining, locationNote: s.locationNote }))}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
