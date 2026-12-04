# Requirements — Premium Township Experience Upgrade

> **Fase:** Phase 1 — Requirements
> **Basis:** hasil `website-audit.md` + `benchmark-research.md`, dipetakan ke Master Prompt (Phase 2–11) dan Acceptance Criteria.
> **Konvensi:** **MUST** (wajib, bagian dari acceptance criteria) · **SHOULD** (sangat dianjurkan) · **MAY** (opsional/roadmap).

---

## 1. Prinsip Non-Negosiabel (berlaku di semua modul)

1. **No fake facts.** Setiap harga, statistik, ketersediaan, waktu tempuh, testimoni, POI, dan posisi peta **MUST** salah satu dari: (a) data terverifikasi, atau (b) **diberi label "ilustrasi/demo" yang jelas & konsisten**. Dilarang menampilkan angka 0 bila data belum ada (tampilkan status jujur seperti "Belum tersedia").
2. **Single source of truth untuk data.** Semua angka turunan (type-count, cluster-count, harga "mulai dari", statistik klaster) **MUST** berasal dari satu service layer, tidak di-hardcode per halaman. Bug "0 tipe" yang lalu menjadi pelajaran; `qref()` dipertahankan.
3. **Disclaimer konsep** ("Independent Concept Redesign — unofficial portfolio project…") **MUST** tetap ada di footer + area sensitif (hero/checkout/data).
4. **Tanpa migration framework.** Tetap Next 16 / Drizzle / Auth.js v5. Tidak ada penggantian stack.
5. **Jangan rusak yang sudah baik** (booking integrity, RBAC, CSP, tokens, QA).
6. **Aksesibilitas WCAG 2.2 AA** + **prefers-reduced-motion** wajib.
7. **Fungsi > tampilan.** Fitur yang ditampilkan (compare, masterplan, booking, filter) **MUST** benar-benar berfungsi, bukan hanya "terlihat bagus".

---

## 2. Functional Requirements

### FR-1 Navigasi Global & Mobile ⛔
- **MUST** menyediakan **navigasi mobile** (hamburger/panel) yang membuka Master Plan, Cluster, Fasilitas, Lokasi, Insights, Bandingkan, Book a Visit, Masuk/Akun.
- **MUST** aksesibel: focus trap, `Esc` menutup, `aria-expanded`, target sentuh ≥ 44px.
- **MUST** menampilkan language switcher & theme toggle di mobile.
- **SHOULD** menghindari layout shift & menjaga CTA "Book a Visit" selalu mudah dijangkau.

### FR-2 Homepage Storytelling 🔴
- **MUST** mempertahankan hero sinematik + stats bar + CTA hierarchy (sudah kuat).
- **MUST** menyajikan 4 pilar kawasan **dengan pendekatan visual berbeda** (foto/editorial/full-width/layered), **bukan** grid ikon seragam.
- **MUST** menampilkan fasilitas di homepage sebagai **visual storytelling** (bukan chip teks saja).
- **MUST** menampilkan cluster pilihan dengan foto, karakter, harga "mulai", **type-count** (sumber sama), dan CTA eksplorasi.
- **MUST** menampilkan statistik dengan **label simulasi per-angka** (mis. badge "ilustrasi").
- **SHOULD** menambahkan master-plan teaser yang mengarah ke pengalaman interaktif.
- **SHOULD** progressive enhancement: konten tetap terbaca tanpa JS.

### FR-3 Cluster Directory 🔴
- **MUST** mempertahankan filter status/harga/urut/search yang berfungsi.
- **MUST** menampilkan kartu kaya: foto, nama, karakter hunian, status, harga "mulai", **type-count** (sumber sama), CTA ke detail.
- **SHOULD** memperbaiki whitespace panel filter + empty-state yang dipoles.

### FR-4 Cluster Detail 🔴
- **MUST** hero + breadcrumb + story + type listing (sumber data sama) + aside booking/lead.
- **MUST** menambahkan **gallery** foto cluster.
- **MUST** menampilkan **karakter arsitektur** & **fasilitas terkait** (kartu visual).
- **SHOULD** site plan placeholder berlabel bila data belum ada (jangan klaim).

### FR-5 Property (House Type) Detail 🔴
- **MUST** menampilkan overview, harga (label demo), spesifikasi (KT/KM/luas tanah/luas bangunan/lantai).
- **MUST** **floor plan**: bila belum ada denah nyata, **relabel** slot (mis. "Interior & denah ilustratif") — tidak boleh menyesatkan.
- **MUST** menyediakan **CTA inquiry** dan **CTA booking**.
- **MUST** menampilkan **related properties** (tipe lain di cluster sama).
- **SHOULD** gallery dengan lightbox; spesifikasi lebih kaya (mis. jumlah lantai, carport).

### FR-6 Property Comparison 🔴
- **MUST** memungkinkan pilih hingga 3 properti, membandingkan spesifikasi (cluster, harga, KT, KM, luas tanah, luas bangunan, lantai, **fasilitas**).
- **MUST** **menyorot perbedaan** spesifikasi secara visual.
- **MUST** menyediakan **tombol hapus** per item (dan reset).
- **MUST** nyaman di mobile (layout kartu/stack, bukan sekadar scroll horizontal yang kehilangan konteks).
- **SHOULD** empty state yang memandu cara menambah properti.

### FR-7 Facilities Directory & Detail 🔴
- **MUST** setiap fasilitas punya **foto representatif** + deskripsi nyata (isi konten seed).
- **MUST** navigasi kategori + galeri visual (bukan daftar seragam).
- **MUST** facility detail: hero photography, description, highlights, gallery, related facilities, cluster terkait, lokasi masterplan.
- **SHOULD** perbaiki grid agar tidak menyisakan ruang kosong (layout masonry/rail/grup yang lebih padat).

### FR-8 Location 🔴
- **MUST** **peta yang benar-benar bekerja** (MapLibre GL / Leaflet — open-source, tanpa API berbayar) dengan marker township + POI kategori.
- **MUST** menampilkan akses utama + amenitas sekitar (pendidikan, kesehatan, retail, transportasi) — **dari sumber/label ilustrasi**.
- **MUST** label "peta skematik/ilustrasi — bukan lokasi sebenarnya" bila koordinat belum terverifikasi.
- **SHOULD** filter kategori POI + jarak (bila terverifikasi).

### FR-9 Interactive Masterplan 🔴 (peningkatan terpenting)
- **MUST** masterplan interaktif: **cluster markers + facility markers + jalan/akses**.
- **MUST** hover (desktop) / tap (mobile) → preview cluster (nama, status, harga, type-count) + CTA detail.
- **MUST** filter kategori lokasi.
- **SHOULD** zoom/pan (jika relevan) + fallback aksesibel (daftar cluster tetap ada untuk keyboard/SR).
- **MUST** label ilustrasi konseptual + data konsisten dengan cluster detail.

### FR-10 Insights & Editorial 🟠
- **MUST** featured article + kategori + listing + article detail + related articles + reading layout.
- **MUST** metadata per artikel (title/desc/OG).
- **SHOULD** body artikel yang layak baca (tetap label demo) + imagery konsisten.

### FR-11 Lead Generation 🟠 (sudah kuat — pertahankan & rapikan)
- **MUST** validasi server-side (Zod), pesan error jelas, loading state, success **hanya** setelah data tersimpan.
- **MUST** simpan field: nama, telepon, email, minat cluster, minat tipe, preferensi kunjungan, pesan; consent privasi.
- **MUST** anti-spam (rate-limit + honeypot/opsional).
- **SHOULD** konfirmasi referensi prospek (sudah) + aksesibilitas form.

### FR-12 Booking Appointment 🟠 (sudah kuat — tambah calendar + status)
- **MUST** mempertahankan integritas (atomic capacity, idempotency, one-active-visit) — **jangan diregresikan**.
- **MUST** Timezone Asia/Jakarta.
- **MUST** status minimal: **Pending, Confirmed, Rescheduled, Cancelled, Completed** (petakan/ tambahkan; jaga back-compat enum).
- **SHOULD** **calendar interface** (pilih tanggal → slot) yang aksesibel, plus daftar slot.
- **SHOULD** admin/agent schedule management yang ada tetap berfungsi untuk reschedule/confirm.
- **MUST NOT** membuat notifikasi email/WA palsu tanpa kredensial.

### FR-13 Auth & Admin (sudah kuat — pertahankan)
- **MUST** RBAC server-side berlapis, secure cookies, rate-limit, logout, audit log.
- **SHOULD** hardening headers tambahan (COOP/CORP) + dokumen batasan rate-limit serverless.

---

## 3. Non-Functional Requirements

### NFR-1 Performance (Core Web Vitals)
- **MUST** menggunakan `next/image` (atau optimasi setara) untuk semua foto konten; `sizes` responsif; format modern (AVIF/WebP via optimizer).
- **MUST** target lab: **LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms** (diukur Lighthouse/DevTools, bukan diklaim).
- **MUST** preconnect ke domain gambar; hero image `priority`; gambar lain `lazy`.
- **MUST** menjaga perf-guard: tanpa heavy JS (gsap/lenis) di initial bundle halaman non-landing.

### NFR-2 Accessibility (WCAG 2.2 AA)
- **MUST** axe sweep 0 serious/critical di semua halaman (publik + app).
- **MUST** keyboard nav penuh, focus-visible, target sentuh, kontras AA dual-theme.
- **MUST** reduced-motion dihormati; konten tidak bergantung pada hover.

### NFR-3 SEO
- **MUST** `sitemap.ts` + `robots.ts` (configurable; untuk showcase minimal `follow`, blokir index bila diinginkan pemilik).
- **MUST** `metadataBase` + OpenGraph/Twitter default + per-halaman `title/description` + canonical.
- **SHOULD** JSON-LD `Organization` (dengan disclaimer); JANGAN structured data rating/harga/alamat yang tak terverifikasi.

### NFR-4 Security
- **MUST** tidak ada secret di client bundle; CSP tetap ketat; authz berlapis.
- **SHOULD** COOP/CORP; dokumentasi rate-limit; `pnpm audit --prod` tanpa high/critical.

### NFR-5 Motion
- **MUST** sistem motion konsisten (timing/easing), reduced-motion; tanpa scroll-hijack/parallax berlebih.
- **SHOULD** image reveal, staggered entrance, gallery transition, hover micro-interactions.

### NFR-6 Data Integrity
- **MUST** tidak ada inkonsistensi antar-halaman; semua turunan dari service layer.
- **MUST** migrasi DB (bila ada) bersifat additive & reversible; enum baru tanpa breaking.

### NFR-7 Responsive
- **MUST** diuji 1440 / 1280 / 768 / 390 / 360 px; tanpa horizontal overflow; grid/card/typografi menyesuaikan.

---

## 4. Acceptance Criteria (Diperluas dari Master Prompt)

1. Tidak ada inkonsistensi data antar-halaman. **(FR-2,3,5,9; NFR-6)**
2. Identitas visual konsisten di semua halaman. **(design-direction)**
3. Tiap halaman punya komposisi relevan, bukan layout generik berulang. **(FR-2,4,7)**
4. Tidak ada statistik/klaim fiktif sebagai fakta. **(Prinsip 1)**
5. Cluster & property discovery berfungsi. **(FR-3,4,5)**
6. Property comparison berfungsi penuh (diff + remove + mobile). **(FR-6)**
7. Masterplan interaktif bekerja + fallback aksesibel. **(FR-9)**
8. Location page kredibel + peta bekerja. **(FR-8)**
9. Facilities punya konten & visual memadai. **(FR-7)**
10. Lead form benar-benar memproses data. **(FR-11)**
11. Booking menyimpan + mencegah double-booking (atau label demo eksplisit). **(FR-12)**
12. Auth aman bila ada dashboard admin. **(FR-13)**
13. Responsive desktop/tablet/mobile. **(NFR-7, FR-1)**
14. Motion halus & tidak merusak usability. **(NFR-5)**
15. Accessibility diperiksa. **(NFR-2)**
16. SEO diperiksa. **(NFR-3)**
17. Performance diuji. **(NFR-1)**
18. Security diuji. **(NFR-4)**
19. Build berhasil. **(gate)**
20. Tidak ada regression kritis. **(qa-strategy)**

---

## 5. Scope & Out-of-Scope

**In-scope:** peningkatan UI/UX & konten halaman publik; masterplan interaktif; location map; compare; property & facility detail; homepage storytelling; mobile nav; SEO dasar; image optimization; motion; aksesibilitas; hardening ringan; dokumentasi & QA.

**Out-of-scope (kecuali diminta):** CMS baru; integrasi email/WhatsApp nyata berbayar; pembayaran; multi-bahasa baru (ID/EN sudah ada); migrasi database destruktif; redesign sistem admin (kecuali perbaikan booking calendar & status).

---

## 6. Asumsi & Dependensi
- **Peta**: MapLibre GL JS (open-source, gaya vektor) atau Leaflet + OpenStreetMap tiles (gratis). Perlu keputusan pada approval (lihat pertanyaan di akhir).
- **Gambar**: tetap Unsplash (demo) atau aset lokal terkurasi; opsional self-host untuk kontrol LCP.
- **Data demo**: seed diperluas (konten fasilitas, body artikel, fasilitas-markers masterplan) dengan label.
- **Environment**: Netlify + Neon tetap. Tidak ada kredensial email/WA.

---

## 7. Risiko
| Risiko | Mitigasi |
|---|---|
| `next/image` pada Unsplash remote butuh `remotePatterns` + optimizer Netlify | Konfigurasi `images.remotePatterns`/`unoptimized` fallback; uji LCP |
| MapLibre menambah bundle | Lazy-load peta (dynamic import), hanya halaman terkait; perf-guard |
| Perubahan enum booking (Pending/Rescheduled) | Additive enum value + mapping UI; jangan hapus nilai lama |
| Konten fasilitas/artikel bertambah → waktu | Batasi jumlah realistis; kualitas > kuantitas |
| Rate-limit serverless tak terdistribusi | Dokumentasikan sebagai known limitation; opsional Upstash |
