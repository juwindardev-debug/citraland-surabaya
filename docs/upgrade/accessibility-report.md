# Accessibility Report

Target: WCAG 2.2 AA.

## Verified (automated)
- **axe-core sweep** (via `@axe-core/playwright`, tags wcag2a/wcag2aa) — **0 critical/serious** across:
  - Public pages: `/`, `/clusters`, `/master-plan`, `/facilities`, `/location`, `/insights`, `/faq`, `/book`, `/compare`, `/login`, `/register`.
  - Detail: cluster + type detail; facility detail; masterplan (open sheet, markers); location (map); compare.
  - App: `/app/agent`, `/app/agent/schedule`, `/app/admin`, `/app/admin/leads`.
- **Mobile nav sheet** axe clean (focus trap, Esc, aria-expanded via Radix Dialog).
- **Gallery lightbox**: keyboard arrows/Esc, focus ring, body-scroll lock.
- **Masterplan/Location markers**: real `<button>`s (keyboard reachable), not hover-only; accessible fallback lists.

## Design measures
- Contrast: OKLCH tokens AA-verified in light + evening dark (design gate). Text never placed on photos without a gradient overlay.
- Focus-visible brass ring globally.
- `prefers-reduced-motion` honored (reveal/Ken-Burns disabled; content visible).
- Progressive enhancement: homepage content visible without JS.

## Known gaps / to verify manually
- Full screen-reader walkthrough (VoiceOver/NVDA) not performed here — recommended.
- Touch-target ≥24px (2.2) reviewed for primary controls; exhaustive audit of every small icon button recommended.
- Dynamic map interactions best verified manually.

## Verdict
Automated AA gates pass across all page types. Manual SR + touch-target audit recommended before launch.
