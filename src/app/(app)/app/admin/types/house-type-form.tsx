"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/actions/types";
import { Field } from "@/components/ui/field";
import { Input, Textarea, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";

type Action = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

export function HouseTypeForm({
  action,
  clusters,
  defaults,
  submitLabel,
}: {
  action: Action;
  clusters: { id: string; name: string }[];
  defaults?: {
    clusterId: string;
    name: string;
    bedrooms: number;
    bathrooms: number;
    landAreaM2: number;
    buildAreaM2: number;
    floors: number;
    priceFromIdr: number;
    floorPlanUrl: string;
    description: string;
    isActive: boolean;
  };
  submitLabel: string;
}) {
  const [state, formAction] = useActionState<ActionResult, FormData>(action, undefined);
  const d = defaults;
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} />
      <Field label="Cluster" htmlFor="clusterId">
        <Select id="clusterId" name="clusterId" required defaultValue={d?.clusterId}>
          <option value="" disabled>Pilih cluster…</option>
          {clusters.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="Nama tipe" htmlFor="name">
        <Input id="name" name="name" required defaultValue={d?.name} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Kamar tidur" htmlFor="bedrooms"><Input id="bedrooms" name="bedrooms" type="number" min={0} required defaultValue={d?.bedrooms ?? 0} /></Field>
        <Field label="Kamar mandi" htmlFor="bathrooms"><Input id="bathrooms" name="bathrooms" type="number" min={0} required defaultValue={d?.bathrooms ?? 0} /></Field>
        <Field label="Lantai" htmlFor="floors"><Input id="floors" name="floors" type="number" min={1} required defaultValue={d?.floors ?? 1} /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Luas tanah (m²)" htmlFor="landAreaM2"><Input id="landAreaM2" name="landAreaM2" type="number" min={0} required defaultValue={d?.landAreaM2 ?? 0} /></Field>
        <Field label="Luas bangunan (m²)" htmlFor="buildAreaM2"><Input id="buildAreaM2" name="buildAreaM2" type="number" min={0} required defaultValue={d?.buildAreaM2 ?? 0} /></Field>
      </div>
      <Field label="Harga mulai (Rp)" htmlFor="priceFromIdr"><Input id="priceFromIdr" name="priceFromIdr" type="number" inputMode="numeric" required defaultValue={d?.priceFromIdr ?? 0} /></Field>
      <Field label="Deskripsi" htmlFor="description"><Textarea id="description" name="description" defaultValue={d?.description} /></Field>
      <Field label="URL gambar / floor plan" htmlFor="floorPlanUrl"><Input id="floorPlanUrl" name="floorPlanUrl" defaultValue={d?.floorPlanUrl} placeholder="https://…" /></Field>
      <label className="flex items-center gap-2 text-sm text-fg">
        <input type="checkbox" name="isActive" defaultChecked={d?.isActive ?? true} className="h-4 w-4" />
        Aktif
      </label>
      <div className="flex justify-end pt-2">
        <SubmitButton pendingText="Menyimpan…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
