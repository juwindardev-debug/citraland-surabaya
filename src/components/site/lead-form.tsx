"use client";

import { useActionState } from "react";
import { submitLeadAction } from "@/lib/actions/booking";
import type { ActionResult } from "@/lib/actions/types";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";

/**
 * Lead capture ("request info") form. Stores a real lead server-side (Zod-validated,
 * rate-limited, consent captured) — success is only shown after the write succeeds.
 * Shared by cluster detail and property/house-type detail.
 */
export function LeadForm({ clusterId, houseTypeId }: { clusterId?: string; houseTypeId?: string }) {
  const [state, formAction] = useActionState<ActionResult, FormData>(submitLeadAction, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <FormMessage error={state?.error} success={state?.success} />
      <input type="hidden" name="clusterId" value={clusterId ?? ""} />
      <input type="hidden" name="houseTypeId" value={houseTypeId ?? ""} />
      <Field label="Nama" htmlFor="lead-name"><Input id="lead-name" name="name" required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Telepon" htmlFor="lead-phone"><Input id="lead-phone" name="phone" inputMode="tel" required /></Field>
        <Field label="Email" htmlFor="lead-email"><Input id="lead-email" name="email" type="email" required /></Field>
      </div>
      <Field label="Pesan (opsional)" htmlFor="lead-message"><Textarea id="lead-message" name="message" /></Field>
      <label className="flex items-start gap-2 text-xs text-muted">
        <input type="checkbox" name="consentMarketing" className="mt-0.5 h-4 w-4" />
        Saya setuju dihubungi untuk informasi &amp; penawaran.
      </label>
      <SubmitButton className="w-full" pendingText="Mengirim…">Minta Informasi</SubmitButton>
    </form>
  );
}
