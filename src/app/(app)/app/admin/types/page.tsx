import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { listAllHouseTypes } from "@/lib/services/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { formatIDR } from "@/lib/domain/money";
import { HouseTypeRowActions } from "./house-type-row-actions";

export const metadata = { title: "Kelola Tipe Rumah" };

export default async function AdminTypesPage() {
  await requireRole("admin");
  const rows = await listAllHouseTypes();

  return (
    <div>
      <PageHeader
        title="Kelola Tipe Rumah"
        description="CRUD tipe rumah per cluster."
        actions={
          <Link href="/app/admin/types/new" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
            Tipe Baru
          </Link>
        }
      />
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Tipe</th>
              <th className="px-4 py-3 font-medium">Cluster</th>
              <th className="px-4 py-3 font-medium">KT/KM</th>
              <th className="px-4 py-3 font-medium">LT/LB</th>
              <th className="px-4 py-3 font-medium">Harga</th>
              <th className="px-4 py-3 font-medium">Aktif</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">Belum ada tipe.</td></tr>
            ) : (
              rows.map((t) => (
                <tr key={t.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/app/admin/types/${t.id}/edit`} className="font-medium text-fg hover:text-accent-text">{t.name}</Link>
                    <div className="text-xs text-muted">/{t.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">{t.clusterName}</td>
                  <td className="px-4 py-3 text-muted">{t.bedrooms}/{t.bathrooms}</td>
                  <td className="px-4 py-3 text-muted">{t.landAreaM2}/{t.buildAreaM2}</td>
                  <td className="px-4 py-3 tabular-nums text-fg">{formatIDR(t.priceFromIdr)}</td>
                  <td className="px-4 py-3">{t.isActive ? <span className="text-success">Ya</span> : <span className="text-muted">Tidak</span>}</td>
                  <td className="px-4 py-3 text-right"><HouseTypeRowActions id={t.id} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
