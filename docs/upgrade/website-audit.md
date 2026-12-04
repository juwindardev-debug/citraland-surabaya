# Website Audit — CitraLand Surabaya

> **Thema:** Premium Township Digital Experience Upgrade
> **Fase:** Phase 1 — Audit & Benchmark Research
> **Tanggal:** 2026-06-04
> **Auditor:** Digital Agency Team (Creative Director, UI/UX, Frontend, Backend, Architect, Motion, SEO, Performance, Security, QA)
> **Sasaran audit:** `https://citraland-surabaya.netlify.app/` + repository `D:\Projects\portofolio-004`
> **Metode:** pembacaan kode sumber, inspeksi DB schema, screenshot browser (desktop 1440px + mobile 390px, 14 tipe halaman), `Playwright`, dan uji live (smoke + booking).

---

## 0. Ringkasan Eksekutif

Proyek ini **jauh di atas rata-rata** untuk sebuah concept redesign: arsitektur bersih (Next 16 App Router, RSC), data layer yang benar (Drizzle + 18 tabel), integritas booking yang serius (atomic capacity guard, idempotency, partial unique index), keamanan yang matang (nonce-based CSP, RBAC berlapis, Argon2id, env validation), dan disiplin QA (63 unit + 36 E2E, axe a11y sweep). Fondasi engineering **layak dipertahankan** — tidak perlu migrasi framework.

Namun, sebagai **premium digital experience**, terdapat jurang antara "kualitas engineering" dan "kedalaman pengalaman visual/konten":

- Beberapa halaman inti (Facilities directory, Facility detail, Location, Master Plan, Property detail, Compare) **belum memenuhi acceptance criteria** dari brief upgrade — secara visual masih "demo", bukan "premium".
- Terdapat **1 celah fungsional P0**: **tidak ada navigasi mobile** (menu primary `hidden lg:flex`, tanpa hamburger) → 5 halaman tak terjangkau di ponsel.
- **Ketidakkonsistenan data/content** antara beberapa halaman sudah teratasi sebagian (type-count) tetapi masih ada **(a)** floor-plan palsu di property detail, **(b)** data fasilitas tanpa gambar/deskripsi nyata.
- **SEO**: `robots: index:false` (sengaja, karena portofolio) tetapi **tidak ada** `sitemap.ts`, `robots.ts`, `metadataBase`, OpenGraph → tidak layak "showcase".
- **Performance**: **0 penggunaan `next/image`** (8 `<img>` mentah) ke Unsplash original-size → risiko LCP; tidak ada preconnect.

**Kesimpulan:** prioritas adalah **memperdalam halaman yang masih tipis** (P1), **memperbaiki celah mobile-nav & SEO dasar** (P0/P1), dan **menaikkan konsistensi desain** — bukan membangun ulang. Detail di bawah.

---

## 1. Inventaris Teknis (Ground Truth)

| Aspek | Temuan |
|---|---|
| Framework | Next.js **16.4.6** (App Router, Turbopack), React **19.3.1**, Tailwind **v4** (`@theme` tokens), TypeScript 5.9 |
| Data | Drizzle ORM **0.45.4** + `postgres` 3.4; PostgreSQL (Neon live; Docker lokal port 5433) |
| Auth | Auth.js / `next-auth` **5.0.0-beta.32** + Argon2id (`hash-wasm`); sesi JWT; RBAC (`customer/agent/admin`) |
| UI libs | Radix (accordion/dialog/tabs/tooltip), cva, embla, recharts 3, @tanstack/react-table, RHF+resolvers, cmdk, vaul, react-day-picker, sonner |
| Motion | `motion`, `gsap`, `lenis` — **lazy, landing-only** |
| i18n | `next-intl` 4 (cookie ID/EN); `next-themes` (light + "evening" dark) |
| Routes | **30 halaman** (`page.tsx`): 14 marketing publik + auth (2) + account/app (admin 7, agent 4) |
| DB | **18 tabel**; money = BIGINT Rupiah (ADR-0004); booking integrity (ADR-0003) |
| Deploy | Netlify (`@netlify/plugin-nextjs`), Neon US-East; `SECRETS_SCAN_OMIT_KEYS` fix |
| QA | 63 unit · 36 E2E (incl. axe + security) · perf-guard script · contrast/parity tools |
| Endpoint | Hanya `/api/auth/[...nextauth]` (Auth.js). Mutasi lain via **Server Actions** |

**Verdict teknis:** fondasi sehat, konvensi konsisten, dokumentasi lengkap (`docs/00–18` + 5 ADR). Tidak ada alasan teknis untuk mengganti framework.

---

## 2. Audit Per Halaman

Legenda: ⛔ P0 (critical) · 🔴 P1 (high) · 🟠 P2 (medium) · 🟡 P3 (enhancement)

### 2.1 Homepage (`/`)
**Kuat:** hero sinematik (Ken-Burns + grain + brass gradient), stats bar menggantung, marquee, featured clusters (type-count **konsisten** dari sumber data), master-plan teaser, testimonials berlabel "(demo)", FAQ, CTA hijau penutup. Typografi Fraunces+Inter kuat, whitespace generous.
**Temuan:**
- 🔴 **Pillars = 4 kartu ikon seragam** (icon-in-circle + judul + paragraf). Brief §9/§7 eksplisit melarang "grid ikon monoton" & "pola visual sama berulang". Ini titik paling "template" di homepage.
- 🔴 **Facilities di homepage = chip teks polos** (tanpa gambar) — brief §9 minta visual storytelling, bukan hanya ikon/teks.
- 🟠 **Reveal (`opacity:0` default)** → konten tersembunyi bila JS gagal/disabled (progressive enhancement). Tidak ada `noscript`/fallback. Lihat §8.
- 🟠 **Statistik** (2.500 Ha, 13.000+, dst.) hardcode & berlabel lewat konteks "(demo)" di hero sub — namun metrik besar berpotensi dibaca sebagai fakta. Perlu label inline yang lebih eksplisit per-stat.
- 🟡 Hero `min-h-[92vh]` pada mobile memakan ruang; headline 3 baris sempit di 390px.

### 2.2 Cluster Directory (`/clusters`)
**Kuat:** card grid rapi, filter status/harga/urut/search berfungsi, type-count akurat (2/2/1…), imagery kohesif (dusk).
**Temuan:**
- 🟠 **Whitespace mati** di bawah panel filter (kolom kiri memanjang kosong) saat kartu lebih sedikit dari tinggi filter.
- 🟡 Tidak ada empty-state yang dipoles untuk kombinasi filter tanpa hasil (perlu verifikasi).
- 🟡 Kartu belum menampilkan "karakter hunian" + CTA eksplorasi eksplisit seperti brief §10 (sebagian sudah ada tagline).

### 2.3 Cluster Detail (`/clusters/[slug]`)
**Kuat:** hero 540px sinematik + breadcrumb + status badge, story, type cards elevated, aside sticky (book + info + lead form), nearby facilities.
**Temuan:**
- 🟠 **Tidak ada gallery** cluster (brief §11 minta gallery + architecture character + site plan). Hanya hero tunggal.
- 🟠 Belum ada **site plan** per cluster.
- 🟡 Related facilities hanya chip; bisa ditingkatkan jadi kartu visual.

### 2.4 Property Detail (`/types/[slug]`)
**Kuat:** breadcrumb, harga, 5 spesifikasi grid, favorit/bandingkan, disclaimer harga.
**Temuan:**
- 🔴 **Slot "floor plan" menampilkan foto interior, bukan denah** (`floorPlanUrl` di-seed = foto ruangan). Menyesatkan → melanggar "jangan tampilkan info tak tersedia seolah benar" (brief §12).
- 🔴 **Tidak ada CTA inquiry/booking** di halaman (brief §12 wajib "Inquiry CTA + Booking CTA").
- 🟠 **Tidak ada "related properties"** (tipe lain di cluster sama).
- 🟠 Gallery hanya 3 thumbnail; tidak ada lightbox/gallery experience.
- 🟡 Spesifikasi belum mencakup luas tanah vs bangunan secara visual/komparatif.

### 2.5 Property Comparison (`/compare`)
**Kuat:** tabel spesifikasi dasar, carry state via `?ids=`, cap 3.
**Temuan:**
- 🔴 **Tidak ada highlighting perbedaan** (brief §13 eksplisit: "visual highlighting pada perbedaan spesifikasi").
- 🔴 **Tidak ada tombol hapus** item dari perbandingan (brief §13 wajib).
- 🟠 **Mobile**: tabel `overflow-x-auto`; dengan 2–3 kolom label baris bisa tergeser keluar viewport → konteks hilang. Perlu layout kartu/stack di mobile.
- 🟠 Data hanya menampilkan tipe yang ada; **tidak ada empty/partial-state guidance** selain teks.
- 🟡 Belum membandingkan fasilitas (brief §13 menyebut "membandingkan fasilitas").

### 2.6 Facilities Directory (`/facilities`)
**Temuan (halaman terlemah):**
- 🔴 **Kartu tanpa gambar — placeholder huruf raksasa** (mis. "C", "F"): data seed fasilitas hanya `[name, slug]` tanpa `imageUrl`/deskripsi nyata → `imageUrl` null → fallback monogram.
- 🔴 **Grid rusak**: dikelompokkan per-kategori, tapi tiap kategori hanya 1 item → `grid-cols-3` menghasilkan **1 kartu per baris**, menyisakan ~2/3 lebar kosong. Tampak seperti "daftar 16 kategori seragam" persis antipattern brief §16.
- 🔴 **Tidak ada navigasi kategori**, tidak ada galeri visual, tidak ada filter/explore system (brief §16).
- 🟡 Cluster-count per fasilitas ditampilkan ("1 cluster terkait") — berguna, pertahankan.

### 2.7 Facility Detail (`/facilities/[slug]`)
- 🔴 **Sangat tipis**: judul + deskripsi 1 baris + daftar "Cluster Terkait". **Tidak ada hero, gallery, highlights.**
- 🔴 "Club House" (contoh di brief §17) tidak menampilkan fotografi, highlight, related facilities, lokasi masterplan. Melanggar §17.

### 2.8 Location (`/location`)
- 🔴 **"Peta" = dua garis + satu pin** (skematik CSS). Brief §15 minta peta yang **benar-benar bekerja** (MapLibre/Leaflet) + POI (pendidikan, kesehatan, retail, transportasi).
- 🟠 **Waktu tempuh hardcode** (±5 mnt, dst.) — diberi label "(ilustrasi)" (baik), tetapi belum ada POI terstruktur.
- 🟡 Aside alamat "demo" — boleh, tetapi pengalaman peta jauh dari standar.

### 2.9 Insights (`/insights`) + Article (`/insights/[slug]`)
**Kuat:** filter kategori (Semua/Berita/Promo), kartu gambar, tanggal.
**Temuan:**
- 🟠 **Imagery tidak konsisten** (dusk exterior vs suburban US house vs interior) — menggerus kohesi brand.
- 🟠 Belum ada **featured article** + reading layout editorial premium (brief §18).
- 🟡 Konten artikel masih sangat pendek ("Contoh berita ilustrasi") — perlu body yang layak baca (tetap berlabel demo).

### 2.10 Master Plan (`/master-plan`)
- 🔴 **Peta interaktif minim**: dot grid + pin status + panel aside. **Tidak ada facility markers, road/access, filter kategori, zoom/pan, hover/tap yang kaya** (brief §14 — "salah satu peningkatan paling penting").
- 🟠 Belum ada preview cluster yang kaya saat hover/tap (baru klik → aside).
- 🟡 Peta skematik dilabeli "(ilustrasi/demo)" — pertahankan label.

### 2.11 Booking (`/book` + `/booking/[token]`)
**Kuat:** arsitektur integritas kelas enterprise (atomic capacity, idempotency, one-active-visit, cancel/reschedule transaksional), slot UI dengan ring aktif, status full.
**Temuan:**
- 🟡 Belum ada **calendar interface** (brief §20: "Calendar interface"), baru grid slot — memadai namun bisa ditingkatkan.
- 🟡 Status booking di DB: `scheduled/confirmed/completed/cancelled` — brief minta "Pending" & "Rescheduled" eksplisit. Perlu pemetaan/penambahan.
- ✅ **Double-booking dicegah** (bukan sekadar demo) — kuat.

### 2.12 Login / Auth (`/login`, `/register`)
**Kuat:** Argon2id, RBAC, sesi, rate-limit, audit log, server-side authorization berlapis (middleware + action + page).
**Temuan:**
- 🟡 Halaman auth fungsional; visual bisa diselaraskan dengan sistem desain premium (minor).

### 2.13 FAQ (`/faq`)
- ✅ Accordion native `<details>` aksesibel; konten jelas + label demo. Minor polish.

### 2.14 Footer & Navigasi Global
- ⛔ **P0 — Tidak ada navigasi mobile**: `<nav className="ml-3 hidden items-center gap-0.5 lg:flex">`; `Book` CTA `hidden … sm:inline-flex`. Di <1024px **tidak ada menu** → Master Plan, Cluster, Fasilitas, Lokasi, Insights **tak bisa diakses** dari ponsel. Ini kegagalan fungsional kritis untuk "responsive experience".
- 🟠 Footer: navigasi + disclaimer baik; tapi belum ada info kontak/SEO internal linking yang kaya.
- 🟠 `Header` menyembunyikan LocaleSwitcher di mobile (`hidden sm:block`) — minor.

---

## 3. Audit Lintas-Aspek

### 3.1 Konsistensi Data
| Temuan | Status | Prio |
|---|---|---|
| Type-count cluster (direktori vs detail vs masterplan) | ✅ **Sudah konsisten** (satu sumber `listClusters` + `qref()` fix) | — |
| Floor-plan property detail = foto interior (menyesatkan) | 🔴 diperbaiki/relabel | P1 |
| Fasilitas tanpa gambar/deskripsi nyata | 🔴 isi konten | P1 |
| Statistik homepage | 🟠 label simulasi per-stat | P2 |
| Waktu tempuh lokasi | 🟠 berlabel ilustrasi (ok) → POI nyata | P2 |

### 3.2 Responsive
- ⛔ **Mobile nav hilang** (P0).
- 🟠 Hero mobile cramped; stats bar overhang berisiko clipping di 360px (perlu cek).
- 🟠 Compare table di mobile (konteks label hilang saat scroll horizontal).
- ✅ Grid clusters/facilities/insights collapse baik (by design).

### 3.3 Accessibility (WCAG 2.2 AA)
- ✅ axe sweep bersih (0 serious) pada halaman publik & app; focus-visible ring; `prefers-reduced-motion` dihormati; `<details>` FAQ; `aria-pressed` pada pin/slot.
- 🟠 **Reveal `opacity:0`** tanpa fallback no-JS (konten hilang bila JS mati) — bukan axe violation tapi robustness.
- 🟡 Touch target sebagian tombol kecil; perlu audit 2.2 (target ≥24px).
- 🟡 Masterplan: hover-only info di desktop harus punya jalur keyboard/tap (sudah ada klik aside — perlu verifikasi).

### 3.4 SEO
- ⛔/**P1** `robots: { index:false, follow:false }` (disengaja untuk portofolio) — untuk "showcase" minimal `follow`/preview layak, keputusan pemilik.
- 🔴 **Tidak ada `sitemap.ts` / `robots.ts`.**
- 🔴 **Tidak ada `metadataBase`**, **OpenGraph/Twitter cards**, canonical.
- 🟠 Per-halaman `metadata` hanya `title` (banyak halaman tanpa `description`/OG).
- 🟠 Structured data (JSON-LD) absen (boleh ditambah untuk Organization/Place hanya jika data terverifikasi; untuk demo gunakan `Organization` dengan disclaimer).

### 3.5 Performance (Core Web Vitals)
- 🔴 **0 `next/image`**; 8 `<img>` mentah ke Unsplash `w=2200/1600` (hero 2200px) → LCP berisiko; tanpa `sizes`, tanpa AVIF/WebP otomatis.
- 🟠 Hero `animate-kenburns` + grain SVG overlay — OK (transform-only) tetapi gambar besar tetap berat.
- 🟠 Tidak ada `preconnect` ke `images.unsplash.com`.
- ✅ Perf-guard: tidak ada heavy chunk (gsap/lenis) di initial JS (verified). Bundle split baik.
- 🟠 Font: 3 family Google via `next/font` (baik) — pastikan `display:swap` (sudah).

### 3.6 Security
- ✅ **Kuat**: nonce CSP (script-src strict-dynamic), HSTS (prod), X-Frame DENY, nosniff, Referrer-Policy, Permissions-Policy; `poweredByHeader:false`.
- ✅ Env validation (Zod) server-only; secret tak masuk client bundle.
- ✅ Authz berlapis; audit log; rate-limit (per-instance, best-effort — **catat sebagai known limitation** untuk serverless).
- 🟡 Rate-limit in-memory (tidak terdistribusi di Netlify functions) — bisa dibypass lintas instance; pertimbangkan Upstash/atau jelaskan sebagai demo.
- 🟡 Missing `Cross-Origin-Opener-Policy`/`Cross-Origin-Resource-Policy` (tambahan hardening).

### 3.7 Error / Loading / Empty States
- ✅ `error.tsx`, `loading.tsx`, `not-found.tsx` ada di root.
- 🟠 Empty states per-domain (compare kosong, filter kosong, fasilitas kosong) masih teks polos — bisa dipoles jadi komponen konsisten (§8 brief).

### 3.8 Motion
- ✅ Konsisten (cubic-bezier standar, reduced-motion), hero/parallax ringan.
- 🟡 Motion "kehidupan" belum merata: banyak halaman statis tanpa micro-interaction/staggered (brief §22). Peluang: image reveal, gallery transition, masterplan interaction, page transitions.

### 3.9 Dependencies (Hygiro)
- 🟡 **Unused libs** terpasang: `cmdk`, `vaul`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `@tanstack/react-query` (cek) — menambah berat install & audit surface. Konsolidasi bila tak dipakai, atau manfaatkan.
- 🟡 1 ADR menyebut react-day-picker 10 vs package 9.4 (inkonsistensi dokumen, minor).

---

## 4. Daftar Temuan Berprioritas (Master Backlog)

### ⛔ P0 — Critical (data integrity / broken functionality)
1. **Mobile navigation tidak ada** → 5 halaman tak terjangkau di <1024px. **BLOKER "responsive experience".**
2. **Property detail: floor-plan menampilkan foto interior** (misrepresentasi) — relabel atau sediakan denah nyata.

### 🔴 P1 — High (art direction / core experience)
3. **Facilities directory** tanpa gambar + grid rusak + tanpa navigasi kategori/galeri (rebuild).
4. **Facility detail** tanpa hero/gallery/highlights (template fasilitas lengkap).
5. **Location page** peta tak berfungsi (ganti peta nyata MapLibre/Leaflet + POI + label ilustrasi).
6. **Master Plan interaktif** minim (facility markers, road/access, filter, zoom/pan, preview kaya).
7. **Compare** tanpa diff-highlight & tanpa remove; perbaiki mobile layout.
8. **Property detail**: CTA inquiry + booking, related properties, gallery/lightbox.
9. **Homepage pillars** monoton (ikon seragam) → storytelling berbeda-beda per pilar.
10. **Homepage facilities** chip teks → visual storytelling.
11. **SEO dasar**: `sitemap.ts`, `robots.ts`, `metadataBase`, OpenGraph/Twitter, canonical, desc per-halaman.
12. **`next/image` + image optimization** (LCP) + preconnect Unsplash.

### 🟠 P2 — Medium (polish / motion / a11y / perf / security)
13. **Reveal no-JS fallback** (progressive enhancement).
14. **Booking calendar interface** + status "Pending/Rescheduled" mapping.
15. **Motion merata**: image reveal, gallery transition, page/micro-interactions; konsisten easing.
16. **Empty/loading/success state** komponen konsisten lintas domain.
17. **Gallery cluster detail** + architecture character + site plan placeholder berlabel.
18. **Statistik** label simulasi eksplisit per angka.
19. **Insights** featured article + reading layout editorial + imagery konsisten.
20. **Security hardening**: COOP/CORP; catat/dokumentasikan batasan rate-limit; (opsional) distribusi.
21. **Dependency hygiene** (hapus/manfaatkan lib tak terpakai).

### 🟡 P3 — Enhancement
22. Page transitions; advanced masterplan (filter kategori lokasi, minimap).
23. Touch-target 2.2 audit; skip-link; fokus trap modal.
24. JSON-LD `Organization` (dengan disclaimer) + internal linking kaya.
25. Polishing tipografi mobile & spasi; footer kaya (kontak).

---

## 5. Yang SUDAH BAIK (Jangan Dirusak)
- Integritas booking (atomic/idempotent/partial-unique) + guest token + audit — **pertahankan**.
- RBAC berlapis + CSP nonce + Argon2id + env validation — **pertahankan**.
- Data layer Drizzle 18 tabel + `qref()` fix + seed konsisten — **pertahankan**.
- Design tokens OKLCH dual-theme AA — **pertahankan & kembangkan**.
- Type-count yang kini konsisten lewat satu sumber — **pertahankan pola**.
- Sistem komponen UI dasar (button/input/field/card) — **kembangkan, bukan tulis ulang**.
- Disiplin QA (unit/E2E/axe/perf-guard) — **pertahankan & perluas**.

---

## 6. Rekomendasi Eksekutif
1. **P0 dulu**: mobile navigation + relabel floor-plan. (1–2 hari)
2. **P1 art direction & depth**: Facilities, Facility detail, Location map, Masterplan interaktif, Compare, Property detail, Homepage storytelling, SEO dasar, `next/image`.
3. **P2 polish**: motion, states, calendar, a11y robustness, security hardening.
4. **P3**: transitions, advanced map, documentation & final QA.

> **Tidak ada kebutuhan mengganti framework, database, atau auth.** Pekerjaan bersifat **memperdalam pengalaman + menutup celah fungsional**, dengan mempertahankan semua fondasi yang sudah kuat. Rincian rencana ada di `requirements.md`, `proposed-architecture.md`, `design-direction.md`, `implementation-roadmap.md`, `qa-strategy.md`.
