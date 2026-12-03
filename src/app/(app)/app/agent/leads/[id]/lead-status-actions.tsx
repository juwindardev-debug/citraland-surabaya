"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateLeadStatusAction } from "@/lib/actions/crm";
import { nextLeadStatuses, LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/domain/lead";
import { Button } from "@/components/ui/button";

export function LeadStatusActions({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const options = nextLeadStatuses(status);
  if (options.length === 0) return <span className="text-xs text-muted">Status final</span>;

  const run = (to: LeadStatus) =>
    start(async () => {
      const res = await updateLeadStatusAction(leadId, to);
      if (res?.error) toast.error(res.error);
      else toast.success(res?.success ?? "Diperbarui");
      router.refresh();
    });

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((to) => (
        <Button key={to} size="sm" variant={to === "lost" ? "danger" : to === "won" ? "primary" : "secondary"} disabled={pending} onClick={() => run(to)}>
          {LEAD_STATUS_LABELS[to]}
        </Button>
      ))}
    </div>
  );
}
