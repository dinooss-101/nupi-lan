# Design Direction: Nupi Lan 2026

**Identity:** Public event and digital heritage site for the **4th Delhi Nupi Lan Observation** (Saturday, 12 December 2026), organised by Ningols United Progressive Initiative (NUPI Delhi) and powered by DMCC & MSAD.
**Personality:** Museum-quality, quiet, dignified, and archival. Never SaaS-like, commercial, or ornamental.
**Visual Language:** Nordic Lagom and Swiss editorial grid with strict `0px` straight-line geometry (`--radius: 0px`) across every authored UI surface.

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Palette

- **Primary canvas (`--paper`):** `#F6F3ED` (warm ivory archival paper)
- **Subtle surface (`--paper-subtle`):** `#EDE8DE` (archival framing mat)
- **Elevated surface (`--white`):** `#FFFDF8` (editorial register / logistics panel)
- **Primary ink (`--ink`):** `#252522` (13.88:1 on `--paper`)
- **Secondary ink (`--muted`):** `#61574F` (6.35:1 on `--paper`, 6.92:1 on `--white`)
- **Deliberate accent (`--wine`):** `#6B2330` (9.94:1 on `--paper`; 10.83:1 `--white` on `--wine` for primary actions and Programme section contrast)
- **Dividers & control borders:** `--stone` (`#C8BDB1` decorative hairlines) and `--control-border` (`#82766B`, 3.99:1 against `--paper` for interactive edges)
- **Error (`--error`):** `#A32832` paired with explicit text explanation

## Typography

- **Display (`--font-serif`):** `Cormorant Garamond` (600, 600-italic, 700), self-hosted WOFF2. Reserved for expressive editorial headlines and historical dates (`1904`, `1939`).
- **Body & UI (`--font-sans`):** `Manrope` (400, 500, 600, 700), self-hosted WOFF2. Body 16px to 18px, `line-height: 1.65`, tabular figures for IST timings.

## Geometry & Motion Envelope

- Every authored UI element maintains `0px` border radius (no pills, rounded cards, decorative arcs, waves, blobs, glassmorphism, or glow).
- Section compositions alternate cleanly across the scroll: asymmetric split Hero, 4-column Event Strip, 2-era History + 4-plate grid, dense 6-column Ima Archive, full-bleed `--wine` 3-phase Programme, interactive 2-mode Participation preview, and 2-column Venue logistics.
- Motion uses straight X/Y translations, `scaleX` architectural hairlines (including the header reading-progress bar), and restrained opacity fades via lazy-loaded GSAP ScrollTrigger and `LazyMotion`, keeping the hero mural immediately painted (`opacity: 1`) and respecting `prefers-reduced-motion: reduce`.
