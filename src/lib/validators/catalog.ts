import { z } from "zod";

/** Turn a name into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const idr = z.coerce
  .number({ message: "Harga harus berupa angka (Rupiah)." })
  .int("Harga harus bilangan bulat Rupiah.")
  .min(0, "Harga tidak boleh negatif.")
  .max(9_000_000_000_000, "Harga terlalu besar.");

export const clusterFormSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  tagline: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  status: z.enum(["available", "coming_soon", "sold_out"]),
  locationNote: z.string().trim().max(160).optional().or(z.literal("")),
  heroImageUrl: z.string().trim().url("URL gambar tidak valid.").optional().or(z.literal("")),
  priceFromIdr: idr,
  mapX: z.coerce.number().min(0).max(100).optional(),
  mapY: z.coerce.number().min(0).max(100).optional(),
  isPublished: z.coerce.boolean().optional(),
});

export type ClusterFormInput = z.infer<typeof clusterFormSchema>;

/** Convert validated cluster input into DB-ready values. */
export function toClusterValues(v: ClusterFormInput) {
  return {
    name: v.name,
    tagline: v.tagline?.trim() ? v.tagline.trim() : null,
    description: v.description?.trim() ? v.description.trim() : null,
    status: v.status,
    locationNote: v.locationNote?.trim() ? v.locationNote.trim() : null,
    heroImageUrl: v.heroImageUrl?.trim() ? v.heroImageUrl.trim() : null,
    priceFromIdr: Math.trunc(v.priceFromIdr),
    mapX: v.mapX != null ? String(v.mapX) : null,
    mapY: v.mapY != null ? String(v.mapY) : null,
    isPublished: v.isPublished ?? true,
  };
}

export const houseTypeFormSchema = z.object({
  clusterId: z.string().uuid("Cluster tidak valid."),
  name: z.string().trim().min(2, "Nama tipe minimal 2 karakter.").max(80),
  bedrooms: z.coerce.number().int().min(0).max(50),
  bathrooms: z.coerce.number().int().min(0).max(50),
  landAreaM2: z.coerce.number().int().min(0).max(100000),
  buildAreaM2: z.coerce.number().int().min(0).max(100000),
  floors: z.coerce.number().int().min(1).max(10),
  priceFromIdr: idr,
  floorPlanUrl: z.string().trim().url("URL floor plan tidak valid.").optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional(),
});

export type HouseTypeFormInput = z.infer<typeof houseTypeFormSchema>;

export function toHouseTypeValues(v: HouseTypeFormInput) {
  return {
    clusterId: v.clusterId,
    name: v.name,
    bedrooms: v.bedrooms,
    bathrooms: v.bathrooms,
    landAreaM2: v.landAreaM2,
    buildAreaM2: v.buildAreaM2,
    floors: v.floors,
    priceFromIdr: Math.trunc(v.priceFromIdr),
    floorPlanUrl: v.floorPlanUrl?.trim() ? v.floorPlanUrl.trim() : null,
    description: v.description?.trim() ? v.description.trim() : null,
    isActive: v.isActive ?? true,
  };
}
