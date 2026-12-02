"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/actions/types";
import { Field } from "@/components/ui/field";
import { Input, Textarea, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";

type Action = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

export function ClusterForm({
  action,
  defaults,
  submitLabel,
}: {
  action: Action;
  defaults?: {
    name: string;
    tagline: string;
    description: string;
    status: string;
    locationNote: string;
    heroImageUrl: string;
    priceFromIdr: number;
    mapX: string;
    mapY: string;
    isPublished: boolean;
  };
  submitLabel: string;
}) {
  const [state, formAction] = useActionState<ActionResult, FormData>(action, undefined);
  const d = defaults;
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} />
      <Field label="Nama cluster" htmlFor="name">
        <Input id="name" name="name" required defaultValue={d?.name} />
      </Field>
      <Field label="Tagline" htmlFor="tagline">
        <Input id="tagline" name="tagline" defaultValue={d?.tagline} />
      </Field>
      <Field label="Deskripsi" htmlFor="description">
        <Textarea id="description" name="description" defaultValue={d?.description} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status" htmlFor="status">
          <Select id="status" name="status" defaultValue={d?.status ?? "available"}>
            <option value="available">Tersedia</option>
            <option value="coming_soon">Segera</option>
            <option value="sold_out">Terjual</option>
          </Select>
        </Field>
        <Field label="Harga mulai (Rp)" htmlFor="priceFromIdr">
          <Input id="priceFromIdr" name="priceFromIdr" type="number" inputMode="numeric" required defaultValue={d?.priceFromIdr ?? 0} />
        </Field>
      </div>
      <Field label="Catatan lokasi" htmlFor="locationNote">
        <Input id="locationNote" name="locationNote" defaultValue={d?.locationNote} />
      </Field>
      <Field label="URL gambar hero" htmlFor="heroImageUrl">
        <Input id="heroImageUrl" name="heroImageUrl" defaultValue={d?.heroImageUrl} placeholder="https://…" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Peta X (%)" htmlFor="mapX">
          <Input id="mapX" name="mapX" type="number" min={0} max={100} defaultValue={d?.mapX} />
        </Field>
        <Field label="Peta Y (%)" htmlFor="mapY">
          <Input id="mapY" name="mapY" type="number" min={0} max={100} defaultValue={d?.mapY} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-fg">
        <input type="checkbox" name="isPublished" defaultChecked={d?.isPublished ?? true} className="h-4 w-4" />
        Publikasikan
      </label>
      <div className="flex justify-end pt-2">
        <SubmitButton pendingText="Menyimpan…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
