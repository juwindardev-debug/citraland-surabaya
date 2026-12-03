import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listFavorites } from "@/lib/services/favorites";
import { formatIDR } from "@/lib/domain/money";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { RemoveFavorite } from "./remove-favorite";

export const metadata = { title: "Favorit" };

export default async function AccountFavoritesPage() {
  const session = await requireUser("/account/favorites");
  const favs = await listFavorites(session.user.id);
  const total = favs.clusters.length + favs.houseTypes.length;

  return (
    <div>
      <PageHeader title="Favorit" description="Cluster & tipe rumah yang Anda simpan." />
      {total === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            Belum ada favorit.{" "}
            <Link href="/clusters" className="text-accent-text underline hover:no-underline">Jelajahi cluster</Link>.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {favs.clusters.length > 0 ? (
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-fg">Cluster</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {favs.clusters.map((c) => (
                  <Card key={c.id} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-surface-2">
                      {c.heroImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.heroImageUrl} alt={c.name} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/clusters/${c.slug}`} className="line-clamp-1 text-sm font-medium text-fg hover:text-accent-text">{c.name}</Link>
                      <div className="text-sm text-accent-text tabular-nums">{formatIDR(c.priceFromIdr)}</div>
                    </div>
                    <RemoveFavorite kind="cluster" id={c.id} />
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          {favs.houseTypes.length > 0 ? (
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-fg">Tipe Rumah</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {favs.houseTypes.map((t) => (
                  <Card key={t.id} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-surface-2">
                      {t.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.imageUrl} alt={t.name} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/types/${t.slug}`} className="line-clamp-1 text-sm font-medium text-fg hover:text-accent-text">{t.name}</Link>
                      <div className="text-xs text-muted">{t.bedrooms} KT · {formatIDR(t.priceFromIdr)}</div>
                    </div>
                    <RemoveFavorite kind="type" id={t.id} />
                  </Card>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
