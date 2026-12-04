# Implementation Roadmap — Premium Township Experience Upgrade

> **Fase:** Phase 1 — Implementation Roadmap
> **Metode:** modular & bertahap (satu modul = satu siklus: Audit → Requirement → Design → Implementasi → Testing → Review → Integration). **Tidak** mengerjakan semua halaman dalam satu perubahan besar.
> **Gate per modul:** `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build` · perf-guard · E2E terkait · axe sweep → baru commit.
> **Prinsip urutan:** P0 (integritas/fungsi) → P1 (art direction & experience) → P2 (motion/a11y/perf/security) → P3 (QA akhir/dokumentasi/deploy).

---

## Phase Map (Ringkas)

| Phase | Fokus | Modul | Prioritas |
|---|---|---|---|
| **U0** | Fondasi sistem & P0 | Design-system primitives tambahan; **Mobile nav**; fix floor-plan relabel | ⛔ P0 + fondasi |
| **U1** | Homepage storytelling | Pilar foto, facilities visual, stats berlabel, progressive enhancement Reveal | 🔴 P1 |
| **U2** | Discovery & detail properti | Cluster directory polish; Cluster detail gallery; Property detail (gallery/floor plan/related/CTA) | 🔴 P1 |
| **U3** | Compare | Diff-highlight + remove + mobile layout + fasilitas | 🔴 P1 |
| **U4** | Facilities | Directory (kategori+galeri) + Facility detail kaya + konten seed | 🔴 P1 |
| **U5** | Masterplan interaktif | SVG interaktif + marker fasilitas + filter + preview + fallback a11y | 🔴 P1 |
| **U6** | Location | Peta Leaflet/MapLibre + POI + filter + label ilustrasi | 🔴 P1 |
| **U7** | Insights editorial | Featured + reading layout + imagery konsisten + metadata | 🟠 P2 |
| **U8** | Booking & lead polish | Calendar interface + status pending/rescheduled; form a11y | 🟠 P2 |
| **U9** | Motion system | Reveal/ImageReveal/Stagger/Hover; page transitions opsional | 🟠 P2 |
| **U10** | SEO & Performance | sitemap/robots/metadataBase/OG/JSON-LD; `next/image` menyeluruh; preconnect | 🔴 P1/P2 |
| **U11** | A11y & Security hardening | axe 2.2 (touch targets), COOP/CORP, dokumentasi rate-limit | 🟠 P2 |
| **U12** | QA akhir & Dokumentasi & Deploy | Regression, responsive matrix, docs deliverable, preview deploy → production | 🟠 P3 |

> **Catatan urutan:** U10 (SEO/perf) sebagian bisa paralel awal karena menyentuh `next.config.ts` & layout global; namun image optimization paling aman setelah struktur gambar halaman stabil. U11 menyusul karena bergantung pada komponen baru.

---

## U0 — Fondasi Sistem & P0 (⛔ Critical)

**Tujuan:** membuka jalan + menutup celah kritis.

**Modul:**
1. **Design-system primitives** (additive): `badge`, `empty-state`, `skeleton`, `section`, `stat`, `sheet`, `tabs`, `breadcrumb`, `lightbox`, `tooltip`. (Dipakai modul berikut.)
2. **Mobile Navigation** (P0): hamburger + sheet (vaul/radix), source-array nav bersama, focus trap, Esc, `aria-expanded`, language+theme di mobile, CTA Book selalu terjangkau.
3. **Floor-plan relabel** (P0): property detail — `floorPlanUrl` hanya denah nyata; seed `floorPlanUrl=null`; render placeholder "Denah ilustratif (demo)" yang jujur; foto interior ke `house_type_images`.

**Requirement:** FR-1, FR-5(partial), Prinsip 1.
**Design:** header mobile sheet mengikuti token; placeholder denah = panel netral + badge demo.
**Testing:** E2E mobile-nav (open→navigate ke 5 halaman→Esc), a11y (focus trap), screenshot 360/390. Unit tak berubah.
**Definition of Done:** di <1024px semua nav reachable; axe 0 serious; typecheck/lint/build hijau.
**Estimasi:** 2–3 hari.

---

## U1 — Homepage Storytelling (🔴 P1)
**Modul:** 
- **Pilar kawasan** — 4 gaya visual berbeda (full-bleed image+overlay, split 7/5, tall image card, horizon band); pakai foto dusk/warm; copy ID/EN.
- **Facilities di homepage** — galeri visual (kartu bergambar horizontal/rail), ganti chip teks.
- **Stats** — komponen `stat` + badge label "ilustrasi/demo" per-angka.
- **Reveal progressive enhancement** — visible-by-default; JS menambah transisi; no-JS tetap tampil.

**Requirement:** FR-2. **Design:** §7 homepage row, §6 stat/section. 
**Testing:** landing E2E (hero/stats/pillars/CTA + a11y), screenshot desktop+mobile, Lighthouse LCP.
**DoD:** pilar tidak lagi grid ikon seragam; fasilitas bergambar; stats berlabel; konten tampil tanpa JS; perf-guard hijau.
**Estimasi:** 3–4 hari.

---

## U2 — Discovery & Property Detail (🔴 P1)
**Modul:**
- **Cluster directory** polish: kartu kaya (karakter + type-count + CTA), perbaiki whitespace filter, empty state.
- **Cluster detail**: galeri (slider/grid + lightbox), karakter arsitektur, fasilitas terkait sebagai kartu visual, site plan placeholder berlabel.
- **Property detail**: gallery+lightbox, floor plan (berlabel/nyata), **CTA inquiry + booking**, **related properties**, spesifikasi diperkaya.

**Requirement:** FR-3, FR-4, FR-5. Service: `getClusterBySlug` (gallery), `getRelatedHouseTypes`.
**Testing:** catalog E2E + new (gallery open, related navigates, CTA submits), a11y.
**DoD:** semua elemen ada & berfungsi; data konsisten; E2E hijau.
**Estimasi:** 4–5 hari.

---

## U3 — Compare (🔴 P1)
**Modul:** diff-highlight (tint baris berbeda), tombol **hapus** per item + reset, toggle via `router.replace`, layout mobile kartu bertumpuk, bandingkan **fasilitas**.
**Requirement:** FR-6. Domain: `compare` diff flags (unit-tested).
**Testing:** unit diff logic; E2E compare (3 item, remove, mobile viewport), a11y.
**DoD:** perbedaan tersorot, remove berfungsi, mobile nyaman, hijau.
**Estimasi:** 2–3 hari.

---

## U4 — Facilities (🔴 P1)
**Modul:** 
- **Seed konten**: setiap fasilitas diberi `imageUrl`, `description` nyata, `highlights`, `gallery`, `mapX/mapY`. (Unsplash terkurasi / self-host.)
- **Directory**: navigasi kategori (chips/tabs) + galeri visual + grid padat (masonry/rail) — perbaiki whitespace.
- **Facility detail**: hero, description, highlights, gallery, related facilities, cluster terkait, posisi masterplan, CTA inquiry relevan.

**Requirement:** FR-7. Skema: `facilities.highlights/gallery/mapX/mapY`. Service: `getFacilityBySlug`, `listFacilities` (kaya).
**Testing:** content E2E (fasilitas gambar tampil, kategori filter, detail kaya), a11y.
**DoD:** tidak ada monogram placeholder; navigasi kategori ada; detail kaya; hijau.
**Estimasi:** 4–5 hari.

---

## U5 — Masterplan Interaktif (🔴 P1 — paling penting)
**Modul:** SVG masterplan (blok cluster/jalan/hijau), marker cluster + **marker fasilitas**, hover/focus/tap → preview card (+CTA), filter kategori (cluster/fasilitas/jalan), zoom/pan opsional, **fallback list a11y** (selalu render), label ilustrasi. Dynamic import.
**Requirement:** FR-9. Service: `masterplan.ts` (clusters + facilities with coords).
**Testing:** E2E (tap marker → preview → CTA; filter; keyboard nav marker), a11y, perf-guard (peta lazy).
**DoD:** interaktif bekerja desktop+mobile+keyboard; fallback ada; hijau.
**Estimasi:** 5–6 hari.

---

## U6 — Location (🔴 P1)
**Modul:** peta nyata (Leaflet + OSM, atau MapLibre), marker township + POI kategori (pendidikan/kesehatan/retail/transport/leisure), filter kategori, popup, label ilustrasi bila koordinat belum terverifikasi, fallback daftar POI + jarak. Dynamic import peta.
**Requirement:** FR-8. Domain: `location.ts` (POIS/ACCESS/TRAVEL + isIllustrative).
**Testing:** E2E (peta termuat, POI tampil, filter), a11y, perf-guard.
**DoD:** peta benar-benar bekerja + POI; label jelas; hijau.
**Estimasi:** 3–4 hari.

---

## U7 — Insights Editorial (🟠 P2)
**Modul:** featured article hero, kategori nav, reading layout (lebar optimal, tipografi), related articles, imagery konsisten (kurasi), body artikel layak baca (label demo), metadata per artikel.
**Requirement:** FR-10.
**Testing:** content E2E (featured, filter, detail, related), a11y.
**Estimasi:** 2–3 hari.

---

## U8 — Booking & Lead Polish (🟠 P2)
**Modul:** **calendar interface** (pilih tanggal→slot) aksesibel + list slot backup; status **Pending/Rescheduled** (enum additive + mapping UI); pertahankan integritas; form lead a11y (error sr, aria). Admin/agent schedule tetap berfungsi.
**Requirement:** FR-12, FR-11. Skema: enum additive.
**Testing:** booking integrity harness (tetap 13/13) + E2E calendar flow; unit status transitions.
**DoD:** calendar bekerja; status sesuai; **tidak ada regresi double-booking**; hijau.
**Estimasi:** 3–4 hari.

---

## U9 — Motion System (🟠 P2)
**Modul:** primitif `Reveal/ImageReveal/Stagger/HoverLift` (visible-by-default), image reveal, gallery crossfade, hover micro-interactions; page transitions (opsional View Transitions). Konsistensi easing; reduced-motion.
**Requirement:** NFR-5.
**Testing:** perf-guard (motion lazy), a11y reduced-motion, screenshot diff.
**Estimasi:** 2–3 hari.

---

## U10 — SEO & Performance (🔴 P1/P2)
**Modul:** `sitemap.ts`, `robots.ts` (configurable), `metadataBase`, OG/Twitter default + per-halaman, canonical, `lib/seo.ts`, JSON-LD Organization (disclaimer). **`next/image` menyeluruh** + `remotePatterns`/self-host + `priority` hero + `sizes` + preconnect. Uji LCP/CLS/INP.
**Requirement:** NFR-1, NFR-3.
**Testing:** Lighthouse (before/after), `next build` bundle, verify OG via meta tags, sitemap/robots output.
**DoD:** LCP lab ≤2.5s target (diukur, dilaporkan jujur), semua gambar teroptimasi, SEO artifacts ada.
**Estimasi:** 3–4 hari.

---

## U11 — A11y & Security Hardening (🟠 P2)
**Modul:** WCAG 2.2 (touch targets ≥24/44, target size), skip-link, focus trap modal/sheet, COOP/CORP headers, dokumentasi batasan rate-limit serverless (opsional Upstash). `pnpm audit --prod`.
**Requirement:** NFR-2, NFR-4.
**Testing:** axe 2.2 ruleset semua halaman; security headers spec (extend); `audit:prod`.
**Estimasi:** 2–3 hari.

---

## U12 — QA Akhir, Dokumentasi, Deploy (🟠 P3)
**Modul:** regression penuh (routing, links, assets, console, TS, build); responsive matrix (1440/1280/768/390/360); seed remote Neon (konten baru); preview deploy → verifikasi → **production (dengan persetujuan pemilik)**; tulis deliverables (`final-audit`, `architecture`, `design-system`, `data-model`, `feature-documentation`, `security-report`, `performance-report`, `accessibility-report`, `qa-report`, `deployment-guide`, `changelog`).
**Testing:** full gates + smoke-live + live-booking + visual screenshots.
**Estimasi:** 3–4 hari.

---

## Estimasi Total
≈ **40–55 hari kerja** (1 developer fokus) — namun dapat dipadatkan dengan prioritisasi: **P0+U1–U6 (core premium)** ≈ 20–28 hari; sisanya polish/SEO/QA.

---

## Urutan Rilis yang Disarankan (Milestone)
- **Milestone A (Core Experience):** U0 → U1 → U2 → U3 → U4 → U5 → U6. (bisa preview deploy)
- **Milestone B (Editorial & Conversions):** U7 → U8 → U9.
- **Milestone C (Excellence & Delivery):** U10 → U11 → U12 (production).

---

## Definition of Done Global (per modul & akhir)
- Semua gate hijau (typecheck/lint/test/build/perf/E2E/axe).
- Tidak ada regresi halaman lama.
- Data konsisten (single source).
- Label demo pada data ilustrasi.
- Responsive (matrix), a11y (axe 0 serious), no console errors.
- Screenshot desktop+mobile tersimpan sebagai bukti.
- Dokumentasi modul diperbarui.

---

## What NOT to do
- Jangan migrasi framework/DB/auth.
- Jangan tulis ulang komponen yang sudah baik.
- Jangan tambah dependency tanpa alasan (peta: Leaflet/MapLibre saja; hindari API berbayar).
- Jangan klaim CWV/tests lulus tanpa mengukur/menjalankan.
- Jangan deploy production menimpa versi aktif tanpa persetujuan.
