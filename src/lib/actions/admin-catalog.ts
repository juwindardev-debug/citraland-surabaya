"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { clusterFormSchema, houseTypeFormSchema, toClusterValues, toHouseTypeValues } from "@/lib/validators/catalog";
import {
  createCluster,
  updateCluster,
  deleteCluster,
  createHouseType,
  updateHouseType,
  deleteHouseType,
  getClusterRow,
} from "@/lib/services/admin-catalog";
import { logAudit } from "@/lib/services/audit";
import type { ActionResult } from "./types";

function parseCluster(fd: FormData) {
  return clusterFormSchema.safeParse({
    name: fd.get("name"),
    tagline: fd.get("tagline") ?? "",
    description: fd.get("description") ?? "",
    status: fd.get("status"),
    locationNote: fd.get("locationNote") ?? "",
    heroImageUrl: fd.get("heroImageUrl") ?? "",
    priceFromIdr: fd.get("priceFromIdr"),
    mapX: fd.get("mapX") || undefined,
    mapY: fd.get("mapY") || undefined,
    isPublished: fd.get("isPublished") === "on" || fd.get("isPublished") === "true",
  });
}

export async function createClusterAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const session = await requireRole("admin");
  const parsed = parseCluster(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  const row = await createCluster(toClusterValues(parsed.data));
  await logAudit({ actorId: session.user.id, action: "cluster.created", entityType: "cluster", entityId: row.id });
  revalidatePath("/app/admin/clusters");
  revalidatePath("/clusters");
  redirect("/app/admin/clusters?created=1");
}

export async function updateClusterAction(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const session = await requireRole("admin");
  const existing = await getClusterRow(id);
  if (!existing) return { error: "Cluster tidak ditemukan." };
  const parsed = parseCluster(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  await updateCluster(id, toClusterValues(parsed.data));
  await logAudit({ actorId: session.user.id, action: "cluster.updated", entityType: "cluster", entityId: id });
  revalidatePath("/app/admin/clusters");
  revalidatePath(`/clusters/${existing.slug}`);
  redirect("/app/admin/clusters?updated=1");
}

export async function toggleClusterPublishAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const session = await requireRole("admin");
  const row = await updateCluster(id, { isPublished });
  if (!row) return { error: "Cluster tidak ditemukan." };
  await logAudit({ actorId: session.user.id, action: isPublished ? "cluster.published" : "cluster.unpublished", entityType: "cluster", entityId: id });
  revalidatePath("/app/admin/clusters");
  revalidatePath("/clusters");
  return { success: isPublished ? "Cluster dipublikasikan." : "Cluster disembunyikan." };
}

export async function deleteClusterAction(id: string): Promise<ActionResult> {
  const session = await requireRole("admin");
  const row = await deleteCluster(id);
  if (!row) return { error: "Cluster tidak ditemukan." };
  await logAudit({ actorId: session.user.id, action: "cluster.deleted", entityType: "cluster", entityId: id });
  revalidatePath("/app/admin/clusters");
  revalidatePath("/clusters");
  return { success: "Cluster dihapus." };
}

function parseType(fd: FormData) {
  return houseTypeFormSchema.safeParse({
    clusterId: fd.get("clusterId"),
    name: fd.get("name"),
    bedrooms: fd.get("bedrooms"),
    bathrooms: fd.get("bathrooms"),
    landAreaM2: fd.get("landAreaM2"),
    buildAreaM2: fd.get("buildAreaM2"),
    floors: fd.get("floors"),
    priceFromIdr: fd.get("priceFromIdr"),
    floorPlanUrl: fd.get("floorPlanUrl") ?? "",
    description: fd.get("description") ?? "",
    isActive: fd.get("isActive") === "on" || fd.get("isActive") === "true",
  });
}

export async function createHouseTypeAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const session = await requireRole("admin");
  const parsed = parseType(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  const row = await createHouseType(toHouseTypeValues(parsed.data));
  await logAudit({ actorId: session.user.id, action: "house_type.created", entityType: "house_type", entityId: row.id });
  revalidatePath("/app/admin/types");
  redirect("/app/admin/types?created=1");
}

export async function updateHouseTypeAction(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const session = await requireRole("admin");
  const parsed = parseType(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  const row = await updateHouseType(id, toHouseTypeValues(parsed.data));
  if (!row) return { error: "Tipe tidak ditemukan." };
  await logAudit({ actorId: session.user.id, action: "house_type.updated", entityType: "house_type", entityId: id });
  revalidatePath("/app/admin/types");
  redirect("/app/admin/types?updated=1");
}

export async function deleteHouseTypeAction(id: string): Promise<ActionResult> {
  const session = await requireRole("admin");
  const row = await deleteHouseType(id);
  if (!row) return { error: "Tipe tidak ditemukan." };
  await logAudit({ actorId: session.user.id, action: "house_type.deleted", entityType: "house_type", entityId: id });
  revalidatePath("/app/admin/types");
  return { success: "Tipe dihapus." };
}
