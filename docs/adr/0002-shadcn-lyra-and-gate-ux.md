# ADR-0002: shadcn radix-lyra Composition, Hero WebP Optimization, and Release-Gate UX

**Status:** Accepted  
**Date:** 2026-12-08

## Context

End-to-end critique and technical auditing identified five friction points in the initial UI:
1. Unscoped Tailwind v4 workspace scanning (`@import "tailwindcss";`) compiled unused `.agents/` classes into production CSS (`82.46 kB`).
2. The hero PNG (`3.58 MB`) and full multi-script `@fontsource` imports inflated initial asset weight, while mobile layout placed copy before the mural.
3. `Participation` and `Venue` exposed internal staging/ops jargon and greyed-out disabled inputs alongside an 8-item governance accordion in the main visitor path.
4. `Memorial` collapsed preview (`8` items) left orphan columns on `3`- and `6`-column grids and hid the `"Known and unknown"` tribute until expanded.
5. Long `whitespace-nowrap` buttons risked clipping on `320px` viewports, and lightboxes lacked keyboard arrow paging (`History` also lacked Prev/Next).

## Decision

1. **Asset & CSS bundle hygiene:** Generate a local WebP (`public/assets/optimized/hero_mural.webp`, 517 KB) served via `<picture>` with the SHA-256-verified PNG preserved untouched as fallback; scope Tailwind v4 via `@import "tailwindcss" source("../src");` and `@source not "../.agents";`; import Latin-only `@fontsource` weights.
2. **Canonical `shadcn` `radix-lyra` primitives (`src/components/ui/`):** Adopt `Tabs`, `Alert`, `Badge`, `Separator`, and `Card` (`0px` corner radius, semantic `--color-*` mappings without altering `:root { --muted: #61574F; }`, and wrapping-safe `Button` text).
3. **Visitor-first Release-Gate UX:** Present a clear *"Registration opening soon"* `Alert`, a plain-text *"What you will need"* checklist while closed, clickable competition category cards synced with `Tabs`, deep-linking from `Programme` Phase 02 to `Competition`, and a single collapsed `"Committee pre-launch status (8 approvals pending)"` disclosure containing all 8 `RELEASE_GATE_ITEMS`.
4. **Symmetrical Memorial & Upgraded Lightboxes:** Set `INITIAL_PREVIEW_COUNT = 11` plus the always-visible `"Known and unknown"` tile (`12` tiles total across `1/2/3/4/6` columns), add touch-visible `"Inspect"`/`"View"` labels, `ArrowLeft`/`ArrowRight` keyboard navigation in both `History` and `Memorial` lightboxes, and `aria-live="polite"` status announcements.

## Consequences

- Production CSS and hero LCP payload drop substantially while all 35 manifest SHA-256 hashes, 11 programme entries, 23 portraits, and 8 explicit release gates remain intact.
- Visitors get a dignified, readable community event experience on mobile and desktop without dead disabled text inputs blocking the scroll flow.
