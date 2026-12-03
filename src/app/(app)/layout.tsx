import { requireUser } from "@/lib/auth/session";
import { type Role } from "@/lib/auth/permissions";
import { AppShell, type NavItem } from "@/components/app/app-shell";

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  customer: [
    { href: "/account", label: "Ringkasan" },
    { href: "/account/visits", label: "Kunjungan Saya" },
    { href: "/account/favorites", label: "Favorit" },
  ],
  agent: [
    { href: "/app/agent", label: "Prospek" },
    { href: "/app/agent/schedule", label: "Jadwal Kunjungan" },
  ],
  admin: [
    { href: "/app/admin", label: "Analitik" },
    { href: "/app/admin/leads", label: "Prospek" },
    { href: "/app/admin/clusters", label: "Cluster" },
    { href: "/app/admin/types", label: "Tipe Rumah" },
  ],
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const role = session.user.role as Role;
  const nav = NAV_BY_ROLE[role] ?? NAV_BY_ROLE.customer;

  return (
    <AppShell
      user={{ name: session.user.name ?? "Pengguna", email: session.user.email ?? "", role }}
      nav={nav}
    >
      {children}
    </AppShell>
  );
}
