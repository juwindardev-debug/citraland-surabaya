import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth/session";
import { homeForRole, type Role } from "@/lib/auth/permissions";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const session = await getSession();
  const role = session?.user?.role as Role | undefined;
  const accountHref = role ? homeForRole(role) : "/login";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-[var(--radius-md)] bg-primary font-display text-base font-semibold text-primary-foreground shadow-[var(--shadow-soft)] ring-1 ring-primary/20">C</span>
          <span className="font-display text-lg font-semibold tracking-tight text-fg">CitraLand</span>
        </Link>

        <nav className="ml-3 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          <Link href="/master-plan" className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg">{t("masterPlan")}</Link>
          <Link href="/clusters" className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg">{t("clusters")}</Link>
          <Link href="/facilities" className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg">{t("facilities")}</Link>
          <Link href="/location" className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg">{t("location")}</Link>
          <Link href="/insights" className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg">{t("insights")}</Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block"><LocaleSwitcher /></div>
          <ThemeToggle />
          <Link href="/book" className="hidden rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition hover:opacity-90 sm:inline-flex">
            {t("book")}
          </Link>
          <Link href={accountHref} className="inline-flex items-center rounded-full border border-border-strong px-4 py-2 text-sm font-medium text-fg transition hover:bg-surface">
            {session?.user ? t("account") : t("login")}
          </Link>
        </div>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const t = await getTranslations("nav");
  const f = await getTranslations("footer");
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="grid h-7 w-7 place-items-center rounded-[var(--radius-md)] bg-primary text-xs font-bold text-primary-foreground">C</span>
            {f("tagline")}
          </div>
          <nav className="flex flex-wrap gap-4 text-sm text-muted">
            <Link href="/clusters" className="hover:text-fg">{t("clusters")}</Link>
            <Link href="/facilities" className="hover:text-fg">{t("facilities")}</Link>
            <Link href="/location" className="hover:text-fg">{t("location")}</Link>
            <Link href="/insights" className="hover:text-fg">{t("insights")}</Link>
            <Link href="/faq" className="hover:text-fg">{t("faq")}</Link>
            <Link href="/compare" className="hover:text-fg">{t("compare")}</Link>
            <Link href="/login" className="hover:text-fg">{t("login")}</Link>
          </nav>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">{f("disclaimer")}</p>
      </div>
    </footer>
  );
}
