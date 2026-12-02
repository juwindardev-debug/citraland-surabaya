import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { listAllClusters } from "@/lib/services/admin-catalog";
import { PageHeader } from "@/components/ui/page-header";
import { formatIDR } from "@/lib/domain/money";
import { ClusterRowActions } from "./cluster-row-actions";

export const metadata = { title: "Kelola Cluster" };

const STATUS_LABEL: Record<string, string> = { available: "Tersedia", coming_soon: "Segera", sold_out: "Terjual" };

export default async function AdminClustersPage() {
  await requireRole("admin");
  const rows = await listAllClusters();

  return (
    <div>
      <PageHeader
        title="Kelola Cluster"
        description="CRUD cluster properti."
        actions={
          <Link href="/app/admin/clusters/new" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
            Cluster Baru
          </Link>
        }
      />
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Harga mulai</th>
              <th className="px-4 py-3 font-medium">Tipe</th>
              <th className="px-4 py-3 font-medium">Publish</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">Belum ada cluster.</td></tr>
            ) : (
              rows.map((c) => (
                <tr key={c.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/app/admin/clusters/${c.id}/edit`} className="font-medium text-fg hover:text-accent-text">{c.name}</Link>
                    <div className="text-xs text-muted">/{c.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">{STATUS_LABEL[c.status] ?? c.status}</td>
                  <td className="px-4 py-3 tabular-nums text-fg">{formatIDR(c.priceFromIdr)}</td>
                  <td className="px-4 py-3 tabular-nums text-muted">{c.typeCount}</td>
                  <td className="px-4 py-3">{c.isPublished ? <span className="text-success">Ya</span> : <span className="text-muted">Tidak</span>}</td>
                  <td className="px-4 py-3">
                    <ClusterRowActions id={c.id} isPublished={c.isPublished} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
