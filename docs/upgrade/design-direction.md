# Design Direction — "Warm Architectural Luxury, Deepened"

> **Fase:** Phase 1 — Design Direction
> **Basis:** benchmark research + identitas yang sudah ada ("Warm Architectural Luxury"). Arah ini **melanjutkan** sistem yang sudah terbukti (tokens OKLCH dual-theme AA) sambil **mendalamkan ekspresi editorial** dan menghapus sisa "rasa template".

---

## 1. Konsep Kreatif

> **"Kota taman yang tertata — hangat, jujur, dan arsitektural."**
> CitraLand diposisikan sebagai *township* keluarga yang **terencana, hijau, dan terhubung**. Bahasa visualnya: **cahaya senja yang hangat, material arsitektural (kayu, batu, kuningan), dan ruang yang lapang**. Bukan kemewahan dingin-berkilau; melainkan **quiet luxury** yang *grounded*.

**Pembeda dari benchmark:** The Forestias = hutan tropis Bangkok; Barangaroo = waterfront kota; Emaar/Arada = skala korporat gurun. **CitraLand = kehangatan arsitektural tropis Indonesia** (dusk glow, taman, keluarga) — karakter yang belum diambil benchmark.

**Pembeda dari "hijau-emas properti mewah generik":** hijau kami adalah **forest-green dalam & tenang** (bukan emerald mengkilap); "emas" kami adalah **brass hangat-matte** yang dipakai *hemat* sebagai aksen garis/label (bukan gradien berlebih); dasar **ivory/sandstone hangat** (bukan putih steril). Aksen mono (JetBrains Mono, tracked) memberi rasa **editorial & presisi arsitektural**.

---

## 2. Prinsip Desain (Non-negotiable)

1. **Photography-led.** Foto adalah bintang; teks memberi konteks. Setiap section storytelling pakai gambar nyata (bukan ikon).
2. **Editorial rhythm.** Ritme majalah: eyebrow mono → display besar → dek → konten. Variasikan komposisi (full-bleed, asimetris, overlap) — **jangan** grid seragam berulang.
3. **Generous whitespace & depth.** Ruang napas luas; elevasi lembut (`shadow-soft/lift`) untuk rasa "crafted".
4. **Satu aksen per layar.** Brass/forest dipakai bertujuan, tidak berteriak.
5. **Honest.** Label "ilustrasi/demo" itu bagian dari estetika (chip kecil, rapi) — kejujuran sebagai kualitas.
6. **Motion melayani pemahaman.** Reveal halus, image reveal, masterplan interaktif — tanpa scroll-hijack.
7. **Berbeda per halaman.** Homepage = sinematik naratif; Cluster = galeri discovery; Detail = editorial produk; Masterplan = peta immersive; Insights = majalah.

---

## 3. Sistem Warna (mempertahankan & menyempurnakan token yang ada)

Token OKLCH di `globals.css` **dipertahankan** (sudah AA dual-theme). Penyesuaian halus yang diusulkan (opsional, diuji kontras):

| Token | Light (sekarang) | Peran |
|---|---|---|
| `--color-bg` | ivory hangat `oklch(0.97 0.006 95)` | kanvas |
| `--color-surface` / `-2` | ivory lebih terang / sandstone | kartu, panel |
| `--color-fg` | forest-charcoal `oklch(0.26 0.02 155)` | teks |
| `--color-primary` | forest green `oklch(0.42 0.07 158)` | aksi utama |
| `--color-accent` / `-text` | brass `oklch(0.66 0.10 70)` / `0.52 0.09 70` | aksen editorial |
| success/info/warning/danger | (tetap) | status & badge demo |

**Pemakaian warna:**
- **Forest green** = CTA utama, header brand mark, blok CTA penutup.
- **Brass** = eyebrow/overline, harga "mulai", garis hairline aksen, underline link, grafik kecil. **Hindari** brass sebagai latar besar.
- **Ivory/sandstone** = latar mayoritas → kesan hangat, bukan dingin.
- **Evening (dark)**: forest-black + ivory text + brass lebih terang. Pertahankan.
- **Label demo**: chip netral (border `--color-border-strong`, teks `--color-muted`) — bukan warna alarm, agar terasa elegan namun jelas.

**Aturan kontras:** setiap kombinasi teks/latar **MUST** lolos AA di dua tema (gate `contrast.py`). Aksen brass **tidak** untuk body text di atas ivory (gunakan `--color-accent-text` yang lebih gelap).

---

## 4. Tipografi

- **Display: Fraunces** (serif variabel, `opsz`) — headline editorial, nama cluster, angka besar. Gunakan optical sizing; hindari terlalu banyak bobot.
- **UI/Body: Inter** — teks, label, tabel.
- **Mono: JetBrains Mono** — eyebrow (tracked `0.22em`), label teknis, dataset "kode".
- **Skala (fluid):**
  - Display-1 (hero): `clamp(2.75rem, 6vw, 4.5rem)` / line-height ~1.02
  - Display-2 (section): `clamp(2rem, 4vw, 3rem)`
  - Heading-3: `1.5rem`; Body-L: `1.05rem`; Body: `0.95rem`; Caption: `0.8rem`; Eyebrow: `0.72rem`.
- **Parity ID/EN**: panjangkan teks EN bisa +20%; gunakan `text-pretty`/`text-balance`, hindari fixed-height pada headline.

---

## 5. Spacing, Grid, Radius, Elevation

- **Spacing scale**: 4/8/12/16/24/32/48/64/96/128 — section padding vertikal generous (`py-20 → py-28`).
- **Container**: `max-w-[1200px]` (sudah); editorial full-bleed untuk hero/galeri.
- **Grid**: 12-col desktop; card grids 1/2/3/4 responsif; **variasikan** — beberapa section full-width image + overlay text, sebagian asimetris (mis. 7/5 split).
- **Radius**: `sm 0.375 · md 0.625 · lg 0.875 · xl 1.25 · 2xl 1.75` (sudah ada).
- **Elevation**: `shadow-soft` (kartu), `shadow-lift` (hover/hero stats), `shadow-inset` (hairline highlight). Depth halus, bukan drop shadow keras.

---

## 6. Komponen — State & Variants (perluasan `components/ui`)

- **Button**: `primary` (forest solid), `secondary` (outline border-strong), `ghost`, `accent` (brass-tint untuk hero CTA), `link-line`. State: default/hover/focus-visible/active/disabled/loading (spinner).
- **Card (surface)**: `card-luxe` (border + shadow-soft), variants: `media` (gambar atas), `editorial` (teks-first), `stat`.
- **Badge**: status ketersediaan (`available` success-tint, `coming_soon` warning-tint, `sold_out` danger-tint) + **`demo` label** (netral).
- **Field/Input/Textarea**: label, hint, error, required; state fokus ring brass.
- **Empty state**: ilustrasi ringan (SVG garis) + pesan + CTA.
- **Skeleton**: shimmer halus untuk loading.
- **Lightbox**: galeri fullscreen, keyboard (←/→/Esc), focus trap, counter.
- **Sheet/MobileNav**: slide-in panel, backdrop, focus trap.
- **Tabs**: kategori (insights, fasilitas) — pakai Radix Tabs (sudah terpasang).
- **Section/Editorial header**: eyebrow + title + desc + optional action.
- **Stat**: angka display + suffix + **label simulasi** opsional.
- **Tooltip**: label peta/marker.

Semua komponen: konsisten token, mendukung dark theme, aksesibel (focus-visible, aria), responsif.

---

## 7. Pola Komposisi Per Halaman (menghindari keseragaman)

| Halaman | Karakter komposisi |
|---|---|
| **Homepage** | Sinematik: hero full-bleed → stats overhang → pilar **foto asimetris** (4 gaya berbeda: full-width image w/ overlay, split 7/5, kartu gambar tall, band horizon) → featured cluster grid → masterplan teaser besar → facilities **galeri visual** → testimonial editorial → FAQ → CTA forest |
| **Cluster Directory** | Galeri discovery: hero kecil + filter sticky kiri + masonry/grid kartu besar bernuansa editorial |
| **Cluster Detail** | Produk editorial: hero sinematik → story → galeri horizontal/slider → karakter arsitektur → type cards → site plan placeholder berlabel → fasilitas terkait → aside booking |
| **Property Detail** | Spesifikasi + galeri/lightbox + denah (placeholder berlabel) + CTA inquiry/booking + related |
| **Compare** | Utility premium: kolom sticky label + highlight diff (tint) + tombol hapus; mobile = kartu bertumpuk |
| **Masterplan** | Immersive: SVG besar full-area + filter chips + preview card mengambang + fallback list |
| **Location** | Peta bekerja (Leaflet) + panel akses/POI + filter kategori + jarak (ilustrasi) |
| **Facilities** | Rail kategori + galeri visual + kartu bergambar; detail = hero + highlights + gallery + related |
| **Insights** | Majalah: featured besar + grid kartu + kategori; detail = reading layout lebar-nyaman + related |
| **Booking** | Fokus & tenang: calendar + slot + ringkasan; step jelas |

---

## 8. Imagery Direction

- **Treatment**: warm/dusk exterior + warm interior; natural light; hindari HDR berlebih; **konsisten** tone (hindari campuran suburban-US-house dengan arsitektur tropis modern).
- **Rasio**: hero 16:9/21:9; kartu 4:3 & 3:2; galeri campuran; fasilitas 16:9.
- **Overlay**: gradient hitam ke transparan untuk teks di atas foto (kontras AA).
- **Grain**: halus untuk hero sinematik saja.
- **Alt text**: deskriptif, bahasa sesuai locale.
- **Sumber**: Unsplash terkurasi (demo) atau self-host. **Wajib** label demo bila bukan aset resmi.

---

## 9. Motion Direction

- **Easing** standar: `cubic-bezier(0.22, 1, 0.36, 1)`; durasi reveal `0.5–0.7s`, hover `0.3s`.
- **Pola**: scroll reveal (fade+rise), staggered entrance (kartu 60ms), image reveal (clip/scale halus), hover lift, masterplan highlight, gallery crossfade, CTA feedback.
- **Prinsip**: visible-by-default (fallback no-JS & reduced-motion), tanpa parallax berlebih, tanpa scroll-hijack.
- **Reduced motion**: semua durasi → ~0; konten langsung terlihat.

---

## 10. Accessibility (desain)
- Kontras AA dual-tema; focus-visible ring brass jelas.
- Target sentuh ≥ 44px (mobile nav, marker, tombol galeri).
- Marker/INFO tidak hover-only (tap & keyboard).
- Label form eksplisit; error jelas; status (demo) terbaca SR.

---

## 11. Tone of Voice (ID, dengan EN parity)
- Hangat, tenang, percaya diri; hindari hiperbola sales ("investasi terbaik!!").
- Jujur: "Data ilustrasi/demo" diperlakukan sebagai kualitas, bukan aib.
- Indonesia primer, Inggris setara makna (parity key dijaga).

---

## 12. Do / Don't
**DO**: foto nyata; whitespace luas; variasi komposisi; brass hemat; label demo rapi; motion halus; grid/kartu aksesibel.
**DON'T**: grid ikon seragam; gradien berlebih; putih steril; klaim angka tanpa label; scroll-hijack; parallax berat; teks di atas foto tanpa overlay kontras; hover-only info.
