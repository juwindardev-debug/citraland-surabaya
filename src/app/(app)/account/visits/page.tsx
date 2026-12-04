import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { listCustomerVisits } from "@/lib/services/booking";
import { formatSlotWib, visitStatusLabel, isActiveVisitStatus } from "@/lib/domain/lead";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { CancelVisitButton } from "./cancel-visit-button";

export const metadata = { title: "My Visits" };

const STATUS_CLS: Record<string, string> = {
  scheduled: "border-info/30 bg-info/10 text-info",
  confirmed: "border-success/30 bg-success/10 text-success",
  completed: "border-border-strong text-muted",
  cancelled: "border-danger/30 bg-danger/10 text-danger",
};

export default async function AccountVisitsPage() {
  const t = await getTranslations("visits");
  const session = await requireUser("/account/visits");
  const visits = await listCustomerVisits(session.user.id);

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("desc")}
        actions={<Link href="/book" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">{t("book")}</Link>}
      />
      {visits.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">{t("empty")} <Link href="/book" className="text-accent-text underline hover:no-underline">{t("book")}</Link>.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {visits.map((v) => {
            const active = isActiveVisitStatus(v.status);
            return (
              <Card key={v.visitId} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-fg">{v.leadCode}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs ${STATUS_CLS[v.status] ?? ""}`}>{visitStatusLabel(v.status, v.rescheduledAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{v.startsAt ? formatSlotWib(new Date(v.startsAt), new Date(v.endsAt)) : "—"}</p>
                </div>
                {active ? <CancelVisitButton visitId={v.visitId} label={t("cancel")} /> : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
