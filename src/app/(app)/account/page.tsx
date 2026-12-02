import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Akun" };

export default async function AccountPage() {
  const session = await requireUser("/account");
  return (
    <div>
      <PageHeader
        title={`Halo, ${session.user.name ?? "Pengguna"}`}
        description="Ringkasan akun Anda. Fitur kunjungan & favorit hadir pada milestone berikutnya (M4)."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg font-semibold text-fg">Kunjungan Saya</h2>
          <p className="mt-1 text-sm text-muted">Lihat & kelola jadwal kunjungan Anda.</p>
          <Link href="/account/visits" className="mt-3 inline-block text-sm text-accent-text hover:underline">
            Buka →
          </Link>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold text-fg">Favorit</h2>
          <p className="mt-1 text-sm text-muted">Cluster & tipe yang Anda simpan.</p>
          <Link href="/account/favorites" className="mt-3 inline-block text-sm text-accent-text hover:underline">
            Buka →
          </Link>
        </Card>
      </div>
    </div>
  );
}
