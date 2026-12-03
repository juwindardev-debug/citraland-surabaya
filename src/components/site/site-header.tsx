import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { homeForRole, type Role } from "@/lib/auth/permissions";

export async function SiteHeader() {
  const session = await getSession();
  const role = session?.user?.role as Role | undefined;
  const accountHref = role ? homeForRole(role) : "/login";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-[var(--radius-md)] bg-primary text-sm font-bold text-primary-foreground">
            C
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-fg">CitraLand</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          <Link href="/master-plan" className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">
            Master Plan
          </Link>
          <Link href="/clusters" className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">
            Cluster
          </Link>
          <Link href="/facilities" className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">
            Fasilitas
          </Link>
          <Link href="/location" className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">
            Lokasi
          </Link>
          <Link href="/insights" className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">
            Insights
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link href="/book" className="hidden rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 sm:inline-flex">
            Book a Visit
          </Link>
          <Link
            href={accountHref}
            className="inline-flex items-center rounded-full border border-border-strong px-4 py-1.5 text-sm font-medium text-fg hover:bg-surface"
          >
            {session?.user ? "Akun" : "Masuk"}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="grid h-7 w-7 place-items-center rounded-[var(--radius-md)] bg-primary text-xs font-bold text-primary-foreground">
              C
            </span>
            CitraLand Surabaya — Independent Concept Redesign
          </div>
          <nav className="flex flex-wrap gap-4 text-sm text-muted">
            <Link href="/clusters" className="hover:text-fg">Cluster</Link>
            <Link href="/facilities" className="hover:text-fg">Fasilitas</Link>
            <Link href="/location" className="hover:text-fg">Lokasi</Link>
            <Link href="/insights" className="hover:text-fg">Insights</Link>
            <Link href="/faq" className="hover:text-fg">FAQ</Link>
            <Link href="/compare" className="hover:text-fg">Bandingkan</Link>
            <Link href="/login" className="hover:text-fg">Masuk</Link>
          </nav>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">
          Independent Concept Redesign — An unofficial portfolio project. Not commissioned by,
          affiliated with, or endorsed by CitraLand or Ciputra Group. Seluruh harga, ketersediaan,
          testimoni, dan statistik bersifat ilustrasi/demo.
        </p>
      </div>
    </footer>
  );
}
