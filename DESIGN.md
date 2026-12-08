# Design Direction: Nupi Lan 2026

**Identity:** Public event and digital heritage site for the **4th Delhi Nupi Lan Observation** (Saturday, 12 December 2026), organised by Ningols United Progressive Initiative (NUPI Delhi) and powered by DMCC, MSAD & Meitei Heritage.
**Personality:** Museum-quality, quiet, dignified, and archival. Never SaaS-like, commercial, or ornamental.
**Visual Language:** Nordic Lagom and Swiss editorial grid with strict `0px` straight-line geometry (`--radius: 0px`) across every authored UI surface.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## Palette (Monumental Archival Indigo, Obsidian & Limestone)

- **Primary canvas (`--background` / `--paper`):** `#F6F4EF` (archival limestone gallery surface)
- **Subtle tray surface (`--muted` / `--paper-subtle`):** `#ECE9E1` (warm stone framing tray)
- **Elevated surface (`--card` / `--white`):** `#FFFFFF` (high-contrast cards, buttons, and specimen plates)
- **Primary ink (`--foreground` / `--ink`):** `#141413` (obsidian charcoal, `16.77:1` on `--background`)
- **Secondary ink (`--muted-foreground`):** `#4D5156` (slate ink, `7.27:1` on `--background`, `7.99:1` on `--card`)
- **Primary accent (`--primary` / `--wine`):** `#1B365D` (sovereign Prussian indigo, `11.03:1` on `--background`, `12.12:1` white-on-primary)
- **Programme contrast bands:** `--wine-band` (`#152B4A`, `14.22:1` white-on-band) and `--wine-deep` (`#0D1B30`, `17.26:1` white-on-deep)
- **Dark-surface metallic accent (`--chart-1`):** `#E6B15C` (antique brass used on `#141413` dark caption plates, `9.49:1`)
- **Dividers & bolded control borders:** `--border` / `--stone` (`#D2CEC4` structural hairlines) and `--input` / `--control-border` (`#5C6066`, `5.75:1` interactive edges)
- **Error (`--destructive` / `--error`):** `#9F1D1D` paired with explicit text explanation (`7.16:1` on `--background`)

## Typography

- **Display (`--font-serif`):** `Cormorant Garamond` (600, 600-italic, 700), self-hosted WOFF2. Reserved for expressive editorial headlines and historical dates (`1904`, `1939`).
- **Body & UI (`--font-sans`):** `Manrope` (400, 500, 600, 700), self-hosted WOFF2. Body 16px to 18px, `line-height: 1.65`, tabular figures for IST timings.

## Geometry & Motion Envelope

- Every authored UI element maintains `0px` border radius (no pills, rounded cards, decorative arcs, waves, blobs, glassmorphism, or glow).
- Section compositions alternate cleanly across the scroll: asymmetric split Hero, 4-column Event Strip, 2-era History + 4-plate grid, dense 6-column Ima Archive, full-bleed `--wine` 3-phase Programme, interactive 2-mode Participation preview, and 2-column Venue logistics.
- Motion uses straight X/Y translations, `scaleX` architectural hairlines (including the header reading-progress bar), and restrained opacity fades via lazy-loaded GSAP ScrollTrigger and `LazyMotion`, keeping the hero mural immediately painted (`opacity: 1`) and respecting `prefers-reduced-motion: reduce`.
