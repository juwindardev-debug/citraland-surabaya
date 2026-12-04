"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X, ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";

export interface MobileNavLink {
  href: string;
  label: string;
}

export interface MobileNavProps {
  primary: MobileNavLink[];
  secondary: MobileNavLink[];
  bookLabel: string;
  accountLabel: string;
  accountHref: string;
  menuLabel: string;
}

/**
 * Accessible mobile navigation (Radix Dialog). Traps focus, closes on Esc / overlay
 * click / link navigation, and returns focus to the trigger. Hidden at >= lg where the
 * desktop nav takes over.
 */
export function MobileNav({ primary, secondary, bookLabel, accountLabel, accountHref, menuLabel }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label={menuLabel}
          className="grid h-9 w-9 place-items-center rounded-full border border-border-strong text-fg transition-colors hover:bg-surface lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex h-full w-[88%] max-w-sm flex-col bg-bg shadow-[var(--shadow-lift)] outline-none"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Dialog.Title className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[var(--radius-md)] bg-primary font-display text-sm font-semibold text-primary-foreground">C</span>
              <span className="font-display text-base font-semibold tracking-tight text-fg">CitraLand</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup menu"
                className="grid h-9 w-9 place-items-center rounded-full border border-border-strong text-fg hover:bg-surface"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </Dialog.Close>
          </div>

          <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-0.5">
              {primary.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    className="flex items-center justify-between rounded-[var(--radius-md)] px-3 py-3 font-display text-lg font-medium text-fg transition-colors hover:bg-surface"
                  >
                    {item.label}
                    <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="my-3 h-px bg-border" />
            <ul className="space-y-0.5">
              {secondary.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    className="block rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-t border-border px-5 py-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
            <Link
              href="/book"
              onClick={close}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition hover:opacity-90"
            >
              {bookLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href={accountHref}
              onClick={close}
              className="mt-2 flex w-full items-center justify-center rounded-full border border-border-strong px-4 py-3 text-sm font-medium text-fg transition hover:bg-surface"
            >
              {accountLabel}
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
