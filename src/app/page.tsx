/**
 * M0 foundation page. This is intentionally NOT the finished landing (that is M6).
 * It demonstrates the design foundation (tokens, typography, buttons, status) and
 * shows the required project disclaimer. Replace/extend in M6.
 */
export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-20">
        <span className="inline-flex w-fit items-center rounded-full border border-accent-text/40 px-3 py-1 text-xs uppercase tracking-[0.2em] text-accent-text">
          Warm Architectural Luxury · M0
        </span>
        <h1 className="mt-6 font-display text-4xl font-semibold leading-tight tracking-tight text-fg sm:text-6xl">
          CitraLand Surabaya
        </h1>
        <p className="mt-4 max-w-xl text-balance text-muted">
          Fondasi proyek (M0): design tokens, tipografi editorial, dan kerangka aplikasi siap.
          Landing sinematik & sistem prospek/booking dibangun pada milestone berikutnya.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
            Primary (forest)
          </span>
          <span className="inline-flex items-center rounded-full border border-accent/60 px-5 py-2.5 text-sm font-medium text-accent-text">
            Outline (brass)
          </span>
          <span className="inline-flex items-center rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-fg">
            Neutral
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-success">success</span>
          <span className="rounded-full border border-info/30 bg-info/10 px-2.5 py-0.5 text-info">info</span>
          <span className="rounded-full border border-warning/30 bg-warning/10 px-2.5 py-0.5 text-warning">warning</span>
          <span className="rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-danger">danger</span>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 text-sm">
          <a href="/login" className="rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:opacity-90">
            Masuk
          </a>
          <a href="/register" className="rounded-full border border-border-strong px-5 py-2.5 font-medium text-fg hover:bg-surface">
            Daftar
          </a>
          <span className="text-xs text-muted">Demo: admin@citraland.test · agent@citraland.test · buyer@citraland.test (Password123!)</span>
        </div>
      </div>

      <footer className="border-t border-border px-6 py-6 text-center text-xs text-muted">
        Independent Concept Redesign — An unofficial portfolio project. Not commissioned by,
        affiliated with, or endorsed by CitraLand or Ciputra Group. All figures shown are
        illustrative/demo.
      </footer>
    </main>
  );
}
