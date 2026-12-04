# Proposed Architecture — Premium Township Experience Upgrade

> **Fase:** Phase 1 — Proposed Architecture
> **Prinsip:** evolusi, bukan revolusi. Mempertahankan Next 16 App Router / RSC, Drizzle, Auth.js v5, Tailwind v4 tokens, dan disiplin QA. Perubahan bersifat **additive & modular**.

---

## 1. Ringkasan Arsitektur Saat Ini (yang dipertahankan)

```
Next 16 App Router (RSC)
 ├─ (marketing)  → halaman publik (14 route) — Server Components + client islands
 ├─ (auth)       → login/register
 ├─ (app)        → account / agent / admin (RBAC)
 ├─ api/auth     → Auth.js
 ├─ middleware   → CSP nonce + RBAC gate
 └─ lib/
     ├─ db (schema + qref helper)      ← sumber kebenaran data
     ├─ services/*  (baca/tulis data)  ← satu-satunya akses DB
     ├─ domain/*    (logika murni: money, compare, lead, analytics)
     ├─ actions/*   (Server Actions, validasi Zod, rate-limit, audit)
     ├─ validators  (Zod)
     ├─ auth        (config, password, permissions, session)
     └─ rate-limit  (in-memory)
```

**Keputusan:** semua fitur baru mengikuti pola ini — data lewat `services`, mutasi lewat `actions` + Zod, logika murni ke `domain`, komponen UI di `components/ui` (primitif) dan komponen domain di folder route.

---

## 2. Perubahan Skema Database (additive, reversible)

> Semua migrasi `drizzle-kit generate` bersifat **additive** — tidak menghapus kolom/enum lama. Money tetap BIGINT Rupiah.

1. **`facilities`** — tambah kolom (nullable agar aman):
   - `highlights` `jsonb` (array string) — sorotan fasilitas.
   - `gallery` `jsonb` (array `{url, alt}`) — galeri fasilitas.
   - `imageUrl`/`description` **diisi** di seed (bukan skema baru, hanya data).
   - `mapX`, `mapY` `numeric` — posisi fasilitas di masterplan (untuk marker).

2. **`clusters`** — tambah `gallery jsonb` (array `{url,alt}`), `sitePlanUrl text` (nullable, berlabel), `architecture character jsonb`/`text` opsional.

3. **`visitSlots`/`visits`** — perluas status tanpa breaking:
   - `visits.status`: tambah `pending` dan `rescheduled` ke enum `visit_status` (**additive**; nilai lama tetap).
   - Mapping UI: `scheduled→"Terkonfirmasi"`? Tidak — pertahankan makna; tambahkan transisi `pending→confirmed` dan flag `rescheduled` (kolom `rescheduledAt timestamp` opsional) atau gunakan riwayat. **Rekomendasi:** tambah nilai enum `pending` & `rescheduled`, plus `updatedAt` sudah ada.

4. **POI (Location)** — tabel baru ringan **opsional**:
   - `pois` { id, name, category (education|health|retail|transport|leisure), lat, lng, distanceNote, isIllustrative bool }.
   - Alternatif tanpa tabel: konstanta terkurasi di `domain/location.ts` dengan `isIllustrative:true`. **Rekomendasi:** mulai sebagai konstanta domain (cepat, tak perlu migrasi), tabel hanya bila perlu edit lewat admin.

5. **`houseTypes`** — pisahkan konsep denah: `floorPlanUrl` **hanya** untuk denah nyata; foto interior di `house_type_images`. Seed diperbaiki: `floorPlanUrl = null` (akan dirender sebagai placeholder "denah ilustratif" berlabel) sampai ada denah asli.

> **File migrasi**: `drizzle/00xx_*.sql` (generated). Uji `db:migrate` lokal + remote; rollback via drop kolom (aman karena additive).

---

## 3. Data & Service Layer (single source of truth)

- **`services/catalog.ts`**: pertahankan `listClusters` (typeCount via `qref`), `getClusterBySlug` (perluas: gallery, sitePlan, architecture). Tambah `getRelatedHouseTypes(clusterId, excludeId)`.
- **`services/content.ts`**: `listFacilities` (perluas: highlights/gallery/mapX/mapY; **hitung clusterCount** via `qref`), `getFacilityBySlug` (detail kaya + related + cluster). `listArticles`/`getArticle`.
- **`services/masterplan.ts`** (baru, tipis): agregasi `listMasterPlanClusters` + `listMasterplanFacilities` (fasilitas dengan mapX/mapY) → satu payload untuk peta.
- **`services/booking.ts`**: pertahankan integritas; tambah `listSlotsForDate`, transisi status `pending/confirmed/rescheduled` beserta guard.
- **`domain/compare.ts`**: perluas `CompareRow` + `diffFlags` (tandai baris yang berbeda antar kolom). Tetap pure & unit-tested.
- **`domain/location.ts`** (baru): `POIS[]`, `ACCESS[]`, `TRAVEL_TIMES[]` dengan `isIllustrative` + helper.

> **Aturan emas:** setiap komponen halaman mengambil data **hanya** dari service; tidak ada query ad-hoc di page; tidak ada angka hardcoded yang bisa diturunkan.

---

## 4. Image Optimization Strategy (Performance)

- Aktifkan `next/image` untuk semua foto konten:
  - `next.config.ts`: `images.remotePatterns` untuk `images.unsplash.com` (+ domain lain bila dipakai), atau **self-host** aset terkurasi di `/public` untuk kontrol penuh & LCP stabil.
  - Hero: `priority` + `sizes="100vw"` + `placeholder="blur"` (blurDataURL).
  - Kartu/gallery: `loading="lazy"` (default), `sizes` akurat per grid.
- Tambah `preconnect` ke host gambar di `<head>`.
- Format: biarkan optimizer Next menghasilkan AVIF/WebP.
- **Reveal**: ganti rilis `opacity:0` default menjadi **visible-by-default + animasi menambah** (atau SSR-visible, JS hanya menambah transisi) agar konten tak hilang tanpa JS; tetap hormati reduced-motion.

---

## 5. Interactive Masterplan (komponen kunci)

**Pendekatan:** SVG interaktif (default) + opsi peta nyata (MapLibre) untuk Location. Untuk masterplan township, **SVG kaya** lebih terkontrol & ringan daripada peta geografis (posisinya konseptual).

```
components/masterplan/
 ├─ masterplan-svg.tsx      (client) — SVG kawasan: blok cluster, jalan, area hijau,
 │                            marker cluster + marker fasilitas; hover/focus/tap
 ├─ masterplan-filters.tsx  (client) — filter kategori (cluster/fasilitas/jalan)
 ├─ cluster-preview-card.tsx(client) — preview + CTA detail
 └─ masterplan-a11y-list.tsx(server) — daftar fallback (semua cluster & fasilitas)
```

- Data dari `services/masterplan.ts` (mapX/mapY, status, harga, typeCount, facility pos).
- **Interaksi**: `onMouseEnter`/`onFocus` (desktop) & `onClick`/`onTouch` (mobile) → set active → preview. Keyboard: marker = `<button>`/`role="button"` dengan `aria-pressed`; daftar fallback selalu dirender untuk SR & no-JS.
- **Zoom/pan**: opsional (transform pada SVG viewBox) — hanya jika tidak mengorbankan aksesibilitas; sediakan tombol +/-.
- **Label**: "Peta skematik konseptual — posisi ilustratif."
- **Lazy**: komponen client di-dynamic import; tidak membebani initial JS.

---

## 6. Location Page with Real Map

- **MapLibre GL JS** (open-source, tanpa API key untuk tile OSM raster) **atau** Leaflet (lebih ringan). Rekomendasi: **Leaflet + OSM** untuk kesederhanaan & bundle kecil; MapLibre bila ingin gaya vektor.
- Komponen `components/location/location-map.tsx` (client, dynamic import, `ssr:false` pada subtree peta).
- Marker township (ilustratif) + POI per kategori + filter kategori + popup info. Label ilustrasi bila koordinat belum terverifikasi.
- Fallback: daftar POI + list jarak (SSR) tetap ada.

---

## 7. Navigation & Layout

- **`components/site/site-header.tsx`**: tambah **MobileNav** (client): tombol hamburger (`aria-expanded`, `aria-controls`), panel slide-in (Radix Dialog atau vaul Drawer yang sudah ada), focus trap, `Esc`. Nav links dirender dari satu array (desktop & mobile berbagi sumber).
- **`SiteFooter`**: perkaya (kontak demo, kolom navigasi, disclaimer) — tetap SSR.
- **Page transitions** (opsional P3): `motion` di level route (View Transitions API bila didukung) — tanpa scroll-hijack.

---

## 8. Motion Architecture

- **`components/motion/`**: primitif reusable — `Reveal`, `ImageReveal`, `Stagger`, `HoverLift`. Berbasis CSS + IntersectionObserver (seperti sekarang) dengan **visible-by-default** fallback. `motion`/GSAP tetap **lazy & landing/masterplan-only**.
- **`lib/motion-policy.ts`**: satu sumber timing/easing + guard reduced-motion (sudah ada; diperluas).
- Hindari menaruh library motion di halaman non-interaktif (jaga perf-guard).

---

## 9. SEO & Metadata Infrastructure

- **`app/sitemap.ts`**: enumerate static routes + dynamic (clusters/types/facilities/articles dari service) dengan `lastModified`.
- **`app/robots.ts`**: aturan + sitemap. `index/follow` **configurable via env** (`NEXT_PUBLIC_ALLOW_INDEX`), default sesuai keputusan pemilik (portofolio: boleh `noindex` tetapi `follow` untuk demo, atau `index` untuk showcase).
- **`lib/seo.ts`**: helper `buildMetadata({title,description,path,image,type})` → OG/Twitter/canonical konsisten; `metadataBase` di root layout dari `AUTH_URL`/site URL.
- **JSON-LD**: `Organization` (dengan disclaimer "independent concept") via komponen `<JsonLd>`; **tanpa** rating/harga/alamat palsu.
- Perbaiki `generateMetadata` per halaman (description, OG image).

---

## 10. State Management & Forms

- Pertahankan **Server Actions + `useActionState` + Zod** untuk form (lead, booking, auth). Tidak menambah state library global.
- Compare state via URL (`?ids=`) — pertahankan; tambah komponen client untuk remove/toggle dengan `router.replace`.
- Filter cluster via searchParams (SSR) — pertahankan; pertimbangkan `useOptimistic` untuk feedback halus.

---

## 11. Komponen Sistem Desain (perluasan, bukan rewrite)

Perluas `components/ui/*` (button/card/field/input/form-message/submit-button) + tambah:
- `badge.tsx` (status ketersediaan, label demo), `empty-state.tsx`, `skeleton.tsx`, `lightbox.tsx` (gallery), `tabs.tsx` (pakai Radix yang sudah terpasang), `breadcrumb.tsx`, `section.tsx` (pola editorial), `stat.tsx` (dengan label simulasi), `sheet.tsx` (mobile nav pakai vaul/radix), `tooltip.tsx` (manfaatkan yang ada).

> Konsistensi via token, tetapi **komposisi per-halaman berbeda** (brief §8).

---

## 12. Struktur Folder Target (additive)

```
src/
 ├─ app/(marketing)/... (perluas page yang ada)
 ├─ app/sitemap.ts, app/robots.ts
 ├─ components/
 │   ├─ ui/            (+badge, empty-state, skeleton, lightbox, section, stat, sheet, tabs, breadcrumb)
 │   ├─ site/          (site-header + mobile-nav)
 │   ├─ masterplan/    (svg, filters, preview, a11y-list)
 │   ├─ location/      (location-map)
 │   ├─ facilities/    (facility-card, facility-gallery)
 │   ├─ types/         (gallery, related, cta-block)
 │   └─ motion/        (reveal, image-reveal, stagger)
 ├─ lib/
 │   ├─ domain/        (+location.ts, compare diff, masterplan helpers)
 │   ├─ services/      (+masterplan.ts, getFacilityBySlug, getRelatedHouseTypes)
 │   ├─ seo.ts
 │   └─ actions/       (perluas booking: calendar/status)
 └─ i18n/messages/     (tambah key ID/EN, parity dijaga)
```

---

## 13. Deployment & Environment
- Netlify + Neon tetap. `pnpm build` (Turbopack). Tambah env opsional: `NEXT_PUBLIC_ALLOW_INDEX`, `NEXT_PUBLIC_SITE_URL` (untuk metadataBase bila AUTH_URL tak tersedia), dan **tidak ada** secret baru untuk peta (OSM gratis).
- Netlify Image CDN: `next/image` pada Netlify memakai Netlify Image CDN — uji; fallback `unoptimized` bila perlu.
- Migrasi DB dijalankan ke Neon sebelum deploy (`seed-remote.ps1` diperluas untuk konten baru).
- **Preview deploy dahulu** sebelum production (sesuai brief §30).

---

## 14. Testing Hooks
- Unit: `domain/compare` (diff), `domain/location`, `services/masterplan` (shape), booking status transitions.
- E2E: mobile nav open/close + reach halaman; compare diff + remove + mobile; masterplan tap → preview; facility detail gallery; location map load + POI; property CTA inquiry/booking.
- Visual/regression: screenshot tiap halaman desktop+mobile; axe sweep tetap.

---

## 15. Keputusan Arsitektur (ringkas)
| # | Keputusan | Alasan |
|---|---|---|
| A1 | Masterplan = SVG interaktif (bukan peta geografis) | posisi konseptual, kontrol visual, ringan |
| A2 | Location = Leaflet/MapLibre (peta nyata) | brief minta peta bekerja + POI |
| A3 | `next/image` + remotePatterns | LCP & CWV |
| A4 | Enum booking additive (pending/rescheduled) | memenuhi status tanpa breaking |
| A5 | POI mulai sebagai konstanta domain (isIllustrative) | cepat, tanpa migrasi prematur |
| A6 | Motion library tetap lazy | jaga perf-guard |
| A7 | Sumber data tunggal via services + `qref` | hilangkan inkonsistensi |
