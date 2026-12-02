# 04 — Design System — "Warm Architectural Luxury"

A fourth distinct identity. Where #1 = calm teal SaaS, #2 = indigo retail, #3 = dark gold
luxury — **#4 = warm, natural, editorial** (forest + sandstone + brass), evoking a master-planned
green township. Elegant, premium, but **light-first** (daylight, not nightclub).

## 1. Direction
**"Quiet luxury, grounded in nature."** Big editorial serif display, generous whitespace, large
architectural photography, thin brass accents, soft natural motion. Feels like a premium
property brochure brought to life — trustworthy, aspirational, calm.

Keywords: **green · clean · modern · connected · editorial · tactile**.

## 2. Color tokens (OKLCH) — light default
| Token | OKLCH | Use |
|---|---|---|
| `--bg` | oklch(0.97 0.006 95) | warm ivory background |
| `--surface` | oklch(0.99 0.004 95) | cards / white-ish |
| `--surface-2` | oklch(0.94 0.008 95) | subtle elevation |
| `--border` | oklch(0.86 0.012 95) | hairlines |
| `--border-strong` | oklch(0.62 0.02 95) | control boundaries (≥3:1) |
| `--fg` | oklch(0.26 0.02 155) | deep forest-ink text |
| `--muted` | oklch(0.48 0.02 155) | secondary text |
| `--primary` | oklch(0.42 0.07 158) | forest green (brand/CTA) |
| `--primary-foreground` | oklch(0.98 0.01 95) | text on green |
| `--accent` | oklch(0.62 0.10 70) | brass / sand accent |
| `--accent-foreground` | oklch(0.24 0.03 70) | text on brass |
| semantic | success/info/warning/danger (AA) | status |

**Dark "evening" theme** (optional): deep forest-black surfaces + warm ivory text + brass.
Both themes **WCAG-AA gated** (contrast.py) like #3.

### Dark "evening" tokens (OKLCH)
| Token | OKLCH | Use |
|---|---|---|
| `--bg` | oklch(0.17 0.012 155) | deep forest-black background |
| `--surface` | oklch(0.21 0.014 155) | cards |
| `--surface-2` | oklch(0.25 0.016 155) | elevation |
| `--border` | oklch(0.34 0.016 155) | hairlines |
| `--border-strong` | oklch(0.52 0.02 155) | control boundaries (≥3:1) |
| `--fg` | oklch(0.95 0.006 95) | warm ivory text |
| `--muted` | oklch(0.72 0.012 95) | secondary text |
| `--primary` | oklch(0.78 0.10 158) | forest green (lifted for dark) |
| `--primary-foreground` | oklch(0.18 0.02 155) | text on green |
| `--accent` | oklch(0.80 0.10 78) | brass |
| `--accent-foreground` | oklch(0.20 0.03 78) | text on brass |
| semantic | success/info/warning/danger (AA) | status |

> Evening theme = "architecture at night" (warm, low, calm) — not a nightclub: no neon, no
> saturated purple/blue. Both light & dark token files are checked by `contrast.py` (hard gate).

### Currency display
Money is integer Rupiah (ADR-0004). Format: `Intl.NumberFormat('id-ID',{style:'currency',
currency:'IDR',maximumFractionDigits:0})` → "Rp 1.500.000.000". No decimals.

## 3. Typography
- **Display:** *"Fraunces"* or *"Playfair Display"* — editorial serif for headlines & big numbers.
- **Sans:** *"Inter"* — UI & body.
- **Mono:** *"JetBrains Mono"* — small technical labels (specs, codes).
- Scale: hero clamp(2.6–5rem), tracking-tight display, comfortable body (1.65 line-height).

## 4. Motion & media
- Hero: large architectural image with slow **Ken-Burns** + GSAP parallax; optional subtle 3D
  arch sculpture (lazy, fallback). Reduced-motion → static.
- Reveals on scroll (motion/GSAP), number count-ups for stats, smooth Lenis scroll (landing).
- Hover: image zoom, underline reveals — restrained.

## 5. Components
Buttons (primary forest / outline brass / ghost), Card (soft, hairline), Badge (status),
Input/Select/Textarea, Tabs, Dialog/Sheet (vaul), Command palette (cmdk), Carousel (embla),
Table (tanstack), ProductCard → **ClusterCard / HouseTypeCard**, StatBlock, RatingStars,
Stepper (booking), Calendar (react-day-picker), MapPanel, Accordion (FAQ), Marquee (trust logos).

## 6. Layout
- **Landing:** full-bleed hero → trust stats → value pillars (Green/Clean/Modern/Connected) →
  master-plan teaser → featured clusters → house types → facilities strip → location → insights →
  testimonials → lead CTA → footer.
- **Cluster/Type:** large imagery, sticky "Book a visit" CTA, spec grid, gallery, floor plan.
- **App (agent/admin):** light editorial dashboard, data tables, calendar, charts.

## 7. Accessibility
AA contrast both themes, focus ring brass, keyboard nav, `prefers-reduced-motion` disables
Ken-Burns/parallax/3D, alt text on all imagery, labelled forms, skip link.

## 8. i18n & theme
next-intl (ID/EN), next-themes (**default light**, optional dark "evening").
