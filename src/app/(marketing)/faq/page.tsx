import { SiteHeader, SiteFooter } from "@/components/site/site-header";
import { listFaqs } from "@/lib/services/content";
import { Accordion } from "@/components/ui/accordion";

export const metadata = { title: "FAQ" };

export default async function FaqPage() {
  const items = await listFaqs();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[820px] px-4 py-10 md:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">Pertanyaan Umum</h1>
        <p className="mt-2 text-muted">Jawaban singkat seputar kawasan &amp; proses (ilustrasi/demo).</p>
        <div className="mt-6 rounded-[var(--radius-lg)] border border-border bg-surface px-5">
          {items.length === 0 ? (
            <p className="py-6 text-sm text-muted">Belum ada FAQ.</p>
          ) : (
            <Accordion items={items} />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
