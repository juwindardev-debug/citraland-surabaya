import { z } from "zod";

const name = z.string().trim().min(2, "Nama minimal 2 karakter.").max(80);
const phone = z
  .string()
  .trim()
  .min(6, "Nomor telepon tidak valid.")
  .max(20, "Nomor telepon terlalu panjang.")
  .regex(/^[0-9+\-\s]+$/, "Nomor telepon hanya boleh angka.");
const email = z.string().trim().email("Email tidak valid.").max(120);
const city = z.string().trim().max(80).optional().or(z.literal(""));
const message = z.string().trim().max(1000).optional().or(z.literal(""));
const optUuid = z.string().uuid().optional().or(z.literal(""));

/** Lead-only capture (e.g. "request info" / brochure). */
export const leadSchema = z.object({
  name,
  phone,
  email,
  city,
  clusterId: optUuid,
  houseTypeId: optUuid,
  message,
  consentMarketing: z.coerce.boolean().optional(),
  utmSource: z.string().max(120).optional().or(z.literal("")),
  utmMedium: z.string().max(120).optional().or(z.literal("")),
  utmCampaign: z.string().max(120).optional().or(z.literal("")),
  utmContent: z.string().max(120).optional().or(z.literal("")),
  referrer: z.string().max(300).optional().or(z.literal("")),
  landingPage: z.string().max(300).optional().or(z.literal("")),
});
export type LeadInput = z.infer<typeof leadSchema>;

/** Booking = lead capture + slot + idempotency key. */
export const bookingSchema = leadSchema.extend({
  slotId: z.string().uuid("Slot tidak valid."),
  idempotencyKey: z.string().trim().min(8, "Idempotency key tidak valid.").max(120),
});
export type BookingInput = z.infer<typeof bookingSchema>;

export function toLeadValues(v: LeadInput) {
  return {
    name: v.name,
    phone: v.phone,
    email: v.email.trim().toLowerCase(),
    city: v.city?.trim() ? v.city.trim() : null,
    clusterId: v.clusterId ? v.clusterId : null,
    houseTypeId: v.houseTypeId ? v.houseTypeId : null,
    message: v.message?.trim() ? v.message.trim() : null,
    utmSource: v.utmSource?.trim() ? v.utmSource.trim() : null,
    utmMedium: v.utmMedium?.trim() ? v.utmMedium.trim() : null,
    utmCampaign: v.utmCampaign?.trim() ? v.utmCampaign.trim() : null,
    utmContent: v.utmContent?.trim() ? v.utmContent.trim() : null,
    referrer: v.referrer?.trim() ? v.referrer.trim() : null,
    landingPage: v.landingPage?.trim() ? v.landingPage.trim() : null,
  };
}
