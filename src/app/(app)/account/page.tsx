import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const t = await getTranslations("account");
  const session = await requireUser("/account");
  return (
    <div>
      <PageHeader title={t("title")} description={session.user.name ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg font-semibold text-fg">{t("visits")}</h2>
          <Link href="/account/visits" className="mt-3 inline-block text-sm text-accent-text hover:underline">{t("visits")} →</Link>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold text-fg">{t("favorites")}</h2>
          <Link href="/account/favorites" className="mt-3 inline-block text-sm text-accent-text hover:underline">{t("favorites")} →</Link>
        </Card>
      </div>
    </div>
  );
}
