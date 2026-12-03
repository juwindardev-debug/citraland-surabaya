"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { assignLeadAction } from "@/lib/actions/crm";

export function AssignSelect({ leadId, agentId, agents }: { leadId: string; agentId: string | null; agents: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <select
      value={agentId ?? ""}
      disabled={pending}
      aria-label="Tugaskan ke agent"
      onChange={(e) =>
        start(async () => {
          const res = await assignLeadAction(leadId, e.target.value || null);
          if (res?.error) toast.error(res.error);
          else toast.success(res?.success ?? "OK");
          router.refresh();
        })
      }
      className="h-8 rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2 text-xs text-fg"
    >
      <option value="">— Belum ditugaskan —</option>
      {agents.map((a) => (
        <option key={a.id} value={a.id}>{a.name}</option>
      ))}
    </select>
  );
}
