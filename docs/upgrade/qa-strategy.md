# QA Strategy — Premium Township Experience Upgrade

> **Fase:** Phase 1 — QA Strategy
> **Tujuan:** memastikan setiap modul dan hasil akhir benar-benar berfungsi, konsisten, aksesibel, cepat, aman, dan tanpa regresi — dengan **bukti pengujian nyata** (bukan klaim).
> **Basis alat yang sudah ada:** Vitest (63 unit), Playwright (36 E2E), `@axe-core/playwright`, `check-perf-guard.mjs`, `replica/tools` (contrast/parity).

---

## 1. Test Pyramid & Cakupan

```
        ┌─────────────────────────────┐
        │  Manual/Exploratory + Visual │  (screenshot diff, 5 breakpoints)
        ├─────────────────────────────┤
        │  E2E (Playwright)            │  alur kritis + a11y + security
        ├─────────────────────────────┤
        │  Integration (service/action)│  qref counts, booking integrity, compare diff
        ├─────────────────────────────┤
        │  Unit (domain, validators)   │  money, compare, location, status transitions
        └─────────────────────────────┘
```

---

## 2. Unit & Integration (Vitest)

**Wajib dipertahankan:** 63 unit existing hijau (money, catalog validators, lead, analytics, rate-limit, password, motion-policy, env, permissions).

**Tambah unit test:**
- `domain/compare`: `diffFlags()` — baris yang berbeda antar kolom terdeteksi benar (angka vs string, normalisasi).
- `domain/location`: struktur POI, `isIllustrative` flag, format jarak.
- `domain/lead`: status transitions booking (pending→confirmed→completed, rescheduled).
- `masterplan` helper: agregasi payload (cluster+fasilitas) shape & dedupe.

**Integration (tanpa browser, DB test / mock):**
- `listClusters`/`listFacilities` typeCount/clusterCount **non-zero** (regression `qref`) untuk single-table **dan** join context (cegah regresi `"leads"."leads"."id"`).
- `getRelatedHouseTypes` exclude self, filter aktif, cluster sama.
- `getFacilityBySlug` mengembalikan gallery/highlights/related.

---

## 3. E2E (Playwright) — Alur Kritis

**Pertahankan (36 existing)**: auth/RBAC, booking guest + a11y, catalog + regression type-count, content, CRM, i18n/theme, landing, security headers, smoke, axe sweep.

**Tambah E2E per modul:**
| Modul | Skenario |
|---|---|
| U0 Mobile nav | viewport <1024: buka hamburger → items terlihat → navigasi ke /master-plan,/clusters,/facilities,/location,/insights → Esc menutup; fokus terjebak; axe |
| U1 Homepage | pilar (4 tipe visual) render, facilities bergambar, stats badge demo, konten tampil (no-JS test via `javaScriptEnabled:false` opsional) |
| U2 Cluster/Property | galeri buka/next, related klik → navigasi, CTA inquiry submit → success, CTA booking |
| U3 Compare | pilih 3 tipe → diff tersorot; hapus 1 → tinggal 2; viewport 390 layout kartu |
| U4 Facilities | gambar tampil (bukan monogram), kategori filter, detail (highlights+gallery+related) |
| U5 Masterplan | tap marker → preview → CTA; filter kategori; keyboard fokus marker; fallback list ada |
| U6 Location | map ter-render (canvas/tiles), POI muncul, filter kategori |
| U7 Insights | featured tampil, filter, article detail + related |
| U8 Booking | calendar pilih tanggal→slot→submit; status badge; **integritas: 2 submit slot sama → 1 sukses 1 ditolak** |
| U10 SEO/Perf | `<meta>` OG/Twitter ada, canonical, sitemap.xml/robots.txt reachable |
| U11 A11y | axe 2.2 ruleset semua halaman (0 serious/critical) |

**Prinsip E2E:** uji **klik semua tombol & hasil interaksi** (bukan hanya tampil); tangkap console errors sebagai kegagalan.

---

## 4. Accessibility (WCAG 2.2 AA)

- **axe sweep otomatis**: publik + detail + app; target **0 serious/critical**. Jalankan per modul.
- **Manual checklist:**
  - Keyboard-only: tab order, focus-visible, skip-link, modal/sheet focus trap + Esc, masterplan marker reachable.
  - Screen reader smoke (VoiceOver/NVDA): landmark, heading order, form label/error, status demo terbaca.
  - Kontras: gate `contrast.py` dual-theme; verifikasi kombinasi baru (badge demo, overlay hero).
  - **Target size (2.2)**: tombol/marker ≥ 24px (idealnya 44px).
  - Reduced-motion: animasi ~0, konten langsung terlihat.
  - Non-hover: info tidak bergantung hover (tap/keyboard).
- **Konten**: alt text deskriptif; heading semantik.

---

## 5. Responsive Testing

Breakpoints wajib: **1440, 1280, 768, 390, 360**.
Cek per halaman: horizontal overflow (tidak ada), wrapping typografi (ID/EN), crop gambar, navigasi (mobile nav), form, card layout, interaksi sentuh, masterplan/map pada mobile.
Alat: Playwright multi-viewport + screenshot; cek `document.documentElement.scrollWidth <= clientWidth`.

---

## 6. Performance Testing (Core Web Vitals)

- **Lighthouse** (lab) per halaman kunci (home, clusters, detail, masterplan, location) — desktop & mobile preset; catat **LCP/CLS/INP/TBT**.
- **Perf-guard** (`check-perf-guard.mjs`): tidak ada chunk berat (gsap/lenis/peta) di initial JS halaman non-terkait. Perluas untuk memastikan Leaflet/MapLibre **lazy**.
- **Bundle watch:** total initial JS tidak membengkak > ambang (tetapkan ambang, mis. +15%).
- **Image:** pastikan `next/image` menghasilkan srcset & format modern; hero `priority`.
- **Target:** LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms (dilaporkan apa adanya; jika gagal → perbaiki atau laporkan known issue).

---

## 7. Security Testing

- **`pnpm audit --prod`**: 0 high/critical.
- **Headers**: extend `security.spec.ts` — CSP, HSTS, X-Frame DENY, nosniff, Referrer-Policy, **COOP/CORP** (baru).
- **Authz**: RBAC matrix (anon/agent/admin/customer) tetap; uji server-side action guard (bukan hanya UI).
- **Input**: validasi Zod server-side (lead/booking/auth); XSS escape (React default) — uji payload di kolom pesan.
- **Secrets**: verifikasi tidak ada di client bundle; `SECRETS_SCAN_OMIT_KEYS` tetap.
- **Rate-limit**: uji burst lead/booking → ditolak; catat batasan per-instance sebagai known limitation.

---

## 8. Data Integrity & Regression

- Setiap perubahan: **regression pass** — routing, broken links (crawl internal), missing assets, console errors, TS errors, build, data antar-halaman konsisten.
- **Konsistensi angka** (kritikal): skrip cek — type-count di `/clusters` == `/clusters/[slug]` == `/master-plan` untuk semua cluster; cluster-count fasilitas == jumlah relasi.
- **Booking integrity harness** (13 skenario) tetap 13/13.

---

## 9. Visual & Content QA
- Screenshot setiap halaman (desktop+mobile) → review manual terhadap `design-direction.md` (komposisi bervariasi, tidak generik).
- Cek **label demo** hadir pada setiap data ilustrasi (harga, statistik, waktu tempuh, peta, testimoni).
- Cek parity i18n (jumlah key ID == EN; `next-intl` tidak missing).

---

## 10. Test Data & Environments
- **Lokal**: Docker Postgres (port 5433) + seed diperluas (fasilitas bergambar, body artikel, POI) — semua label demo.
- **Preview (Netlify deploy preview)**: uji dengan Neon (seed remote) sebelum production.
- **Production**: hanya setelah persetujuan pemilik; verifikasi `smoke-live.ps1` + `live-booking.mjs` + screenshot live.

---

## 11. Gates & CI (Definition of Green)
Per PR/modul, semua harus lulus:
```
pnpm typecheck  &&  pnpm lint  &&  pnpm test  &&  pnpm build
node scripts/check-perf-guard.mjs
pnpm test:e2e        (modul terkait + smoke + axe)
pnpm audit:prod
```
Plus: tidak ada console error; tidak ada horizontal overflow pada matrix; label demo lengkap.

---

## 12. Deliverables Pengujian (untuk Phase 11 docs)
- `qa-report.md`: hasil per modul (pass/fail + bukti screenshot + log).
- `accessibility-report.md`: axe per halaman + checklist manual.
- `performance-report.md`: Lighthouse sebelum/sesudah + CWV.
- `security-report.md`: audit, headers, authz matrix, known limitations.
- Daftar **known limitations** & **remaining issues** yang jujur.

---

## 13. Risiko Pengujian & Mitigasi
| Risiko | Mitigasi |
|---|---|
| Map/peta sulit diuji otomatis | Uji keberadaan container + jumlah marker DOM + interaksi; screenshot; manual |
| Screenshot flaky (reveal/animasi) | `reducedMotion: reduce` + tunggu networkidle + stabilkan waktu |
| Perf regresi diam-diam | perf-guard + bundle watch per PR |
| E2E memperlambat | jalankan subset per modul, full suite di milestone |
| Data seed demo drif | seed idempotent (truncate+insert) + skrip konsistensi |
