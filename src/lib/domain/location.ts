/**
 * Location data for the township — ALL ILLUSTRATIVE/DEMO.
 * Coordinates approximate Surabaya Barat but are NOT verified; the map is a conceptual
 * aid, not a factual claim about real POI positions. Travel times are illustrative.
 */

export type PoiCategory = "education" | "health" | "retail" | "transport" | "leisure";

export interface Poi {
  id: string;
  name: string;
  category: PoiCategory;
  lat: number;
  lng: number;
  distanceNote: string; // illustrative
}

export const POI_CATEGORY_LABEL: Record<PoiCategory, string> = {
  education: "Pendidikan",
  health: "Kesehatan",
  retail: "Retail & Belanja",
  transport: "Transportasi & Akses",
  leisure: "Rekreasi",
};

// Approx township anchor (Surabaya Barat) — illustrative.
export const TOWNSHIP = { lat: -7.2906, lng: 112.628, name: "CitraLand Surabaya (demo)" };

// Illustrative POIs around the anchor. Demo only — positions/distances not verified.
export const POIS: Poi[] = [
  { id: "uc", name: "Universitas (demo)", category: "education", lat: -7.2814, lng: 112.6385, distanceNote: "±10 menit" },
  { id: "sekolah", name: "Sekolah Nasional (demo)", category: "education", lat: -7.2966, lng: 112.6362, distanceNote: "±7 menit" },
  { id: "rs", name: "Rumah Sakit (demo)", category: "health", lat: -7.2836, lng: 112.6172, distanceNote: "±8 menit" },
  { id: "klinik", name: "Klinik Kawasan (demo)", category: "health", lat: -7.2925, lng: 112.6305, distanceNote: "±3 menit" },
  { id: "mall", name: "Pusat Belanja (demo)", category: "retail", lat: -7.2851, lng: 112.6231, distanceNote: "±6 menit" },
  { id: "pasar", name: "Supermarket (demo)", category: "retail", lat: -7.2941, lng: 112.6215, distanceNote: "±5 menit" },
  { id: "tol", name: "Akses Tol (demo)", category: "transport", lat: -7.3055, lng: 112.6402, distanceNote: "±10 menit" },
  { id: "terminal", name: "Terminal (demo)", category: "transport", lat: -7.3128, lng: 112.6479, distanceNote: "±20 menit" },
  { id: "taman", name: "Taman Kota (demo)", category: "leisure", lat: -7.2884, lng: 112.6335, distanceNote: "±5 menit" },
  { id: "golf", name: "Kawasan Rekreasi (demo)", category: "leisure", lat: -7.2762, lng: 112.6308, distanceNote: "±12 menit" },
];

// Illustrative travel times (city-scale).
export const TRAVEL_TIMES: { label: string; time: string }[] = [
  { label: "Supermarket", time: "±5 menit" },
  { label: "Rumah Sakit", time: "±8 menit" },
  { label: "Bank", time: "±5 menit" },
  { label: "Taman", time: "±5 menit" },
  { label: "Universitas", time: "±10 menit" },
  { label: "Pusat Kota", time: "±30 menit" },
  { label: "Bandara", time: "±45 menit" },
  { label: "Tol", time: "±10 menit" },
];

export const MAIN_ACCESS: string[] = [
  "Jalur lingkar luar (outer ring road) — ilustrasi",
  "Akses radial road ke pusat bisnis Surabaya Barat — ilustrasi",
  "Koneksi tol & jalan arteri — ilustrasi",
];
