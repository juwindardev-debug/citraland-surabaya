import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Favorit" };

export default async function AccountFavoritesPage() {
  await requireUser("/account/favorites");
  return (
    <div>
      <PageHeader title="Favorit" description="Cluster & tipe rumah yang Anda simpan." />
      <Card>
        <p className="text-sm text-muted">Fitur favorit dibangun pada M2/M4.</p>
      </Card>
    </div>
  );
}
