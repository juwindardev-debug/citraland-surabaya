# 07 — Design References & Inspiration

We are building **our own premium concept** for the brand **CitraLand Surabaya** (name unchanged).
The real site is an **example / reference** for the business domain and expected content — **not a
layout to copy**. Below: what we learn from it, plus the premium sites that inform the *craft*.
(Awwwards & Compass returned 403/418 to the fetcher; their patterns are noted from prior knowledge.)

## Reference domain — CitraLand Surabaya (example only)
- Positioning: **"The Singapore of Surabaya"** — Green · Clean · Modern, master-planned township.
- Scale signals: **2,500 Ha total**, **1,100 Ha developed**, **13,000+ families**, **~30 years**,
  **11+ clusters**.
- Domain content the audience expects (we design **our own** take on these): About/vision + founder
  philosophy, Product (Residential · High-Rise · Commercial), **Facilities (16 categories)**,
  Location (connectivity + key travel times), News/Promo, Testimonials, FAQ, Contact, and
  **lead-capture** (brochure / offer / visit).
- **Our stance:** the original is a busy multi-menu + form-first layout. We design a **calmer,
  editorial, luxury** experience with stronger imagery, faster pages, and a **real lead/booking
  system** — the concept & system are ours.

## Premium references & takeaways (craft)
| Reference | What to borrow |
|---|---|
| **SERHANT.** (serhant.com) | Cinematic hero; "Featured Properties" cards with price/area/beds; "Regions" grid; "New Developments" editorial cards; press logos; confident type. → featured **clusters**, **house-type cards**, **insights**. |
| **Sotheby's International Realty** | Restrained luxury, large imagery, understated serif+sans pairing, elegant property detail. |
| **Knight Frank / Savills / CBRE** | Corporate-yet-premium; clear spec tables; location/connectivity; trust via credentials & numbers. |
| **Compass** (patterns) | Editorial typography, big whitespace, map-led discovery, saved-search UX. → **master-plan map** + **favorites/compare**. |
| **Awwwards — Real Estate / Luxury** (patterns) | Full-bleed imagery, slow Ken-Burns, scroll-linked reveals, oversized serif headlines, brass/hairline dividers, sticky CTAs. → landing choreography (GSAP/Lenis, lazy). |
| **Dubai/Emaar & Singapore township sites** | Interactive master-plan (clickable pins), amenity iconography, lifestyle storytelling. → **interactive master plan** + **facilities directory**. |

## Visual direction (our concept)
- **Palette:** warm ivory/sand background, **forest green** primary, **brass** accent — natural,
  trustworthy, premium (distinct from #1 teal, #2 indigo, #3 dark-gold).
- **Type:** editorial **serif display** (Fraunces/Playfair) + **Inter** UI — brochure feel.
- **Imagery-led:** large architectural renders/photos; minimal chrome; hairline borders.
- **Motion:** slow, expensive-feeling (Ken-Burns, parallax, count-up), never busy; respects
  reduced-motion.
- **Conversion:** persistent but tasteful "Book a Visit" CTA; gated brochure download.

## Imagery strategy (for the build)
- Curated royalty-free architecture/interior/greenery photos (Unsplash) with consistent warm
  grading, OR AI-generated renders. Store URLs in seed; `next/image` optimization.
- Master-plan: stylized SVG map with positioned cluster pins (no external map API needed) + an
  optional static map on the Location page.

## Anti-patterns to avoid
- Cluttered mega-menus, autoplay loud video, pop-up-on-load, stocky clip-art icons, low contrast,
  motion that ignores reduced-motion, fake urgency countdowns.
