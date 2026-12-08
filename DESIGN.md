# Design Direction: Nupi Lan 2026

**Identity:** Public event and digital heritage site for the **4th Delhi Nupi Lan Observation** (Saturday, 12 December 2026), organised by Ningols United Progressive Initiative (NUPI Delhi) and powered by DMCC, MSAD & Meitei Heritage.
**Personality:** Museum-quality, quiet, dignified, and archival. Never SaaS-like, commercial, or ornamental.
**Visual Language:** Nordic Lagom and Swiss editorial grid with strict `0px` straight-line geometry (`--radius: 0px`) across every authored UI surface.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## Palette (Official `shadcn` Zinc + Rose `radix-lyra` Preset)

- **Primary canvas (`--background` / `--paper`):** `oklch(0.985 0.002 286.3)` (`#FAFAFA` crisp gallery zinc-50)
- **Subtle tray surface (`--muted` / `--paper-subtle`):** `oklch(0.967 0.001 286.375)` (`#F4F4F5` zinc-100 framing tray)
- **Elevated surface (`--card` / `--white`):** `oklch(1 0 0)` (`#FFFFFF` high-contrast cards, buttons, and specimen plates)
- **Primary ink (`--foreground` / `--ink`):** `oklch(0.141 0.005 285.823)` (`#09090B` jet obsidian, `19.06:1` on `--background`)
- **Secondary ink (`--muted-foreground`):** `oklch(0.442 0.017 285.786)` (`#52525B` zinc-600, `>7.2:1` AAA/AA contrast across surfaces)
- **Primary accent (`--primary` / `--wine`):** `oklch(0.514 0.222 16.935)` (`#BE123C` Rose 700, `6.02:1` on `--background`, `6.29:1` white-on-primary)
- **Programme contrast bands:** `--wine-band` (`oklch(0.41 0.159 10.272)` `#881337` Rose 900, `9.57:1`) and `--wine-deep` (`oklch(0.281 0.114 10)` `#4C0519` Rose 950, `15.64:1`)
- **Dividers & bolded control borders:** `--border` / `--stone` (`oklch(0.871 0.006 286.286)` `#D4D4D8` structural hairlines) and `--input` / `--control-border` (`oklch(0.442 0.017 285.786)` `#52525B` bolded interactive edges)
- **Error (`--destructive` / `--error`):** `oklch(0.577 0.245 27.325)` paired with explicit text explanation

## Typography

- **Display (`--font-serif`):** `Cormorant Garamond` (600, 600-italic, 700), self-hosted WOFF2. Reserved for expressive editorial headlines and historical dates (`1904`, `1939`).
- **Body & UI (`--font-sans`):** `Manrope` (400, 500, 600, 700), self-hosted WOFF2. Body 16px to 18px, `line-height: 1.65`, tabular figures for IST timings.

## Geometry & Motion Envelope

- Every authored UI element maintains `0px` border radius (no pills, rounded cards, decorative arcs, waves, blobs, glassmorphism, or glow).
- Section compositions alternate cleanly across the scroll: asymmetric split Hero, 4-column Event Strip, 2-era History + 4-plate grid, dense 6-column Ima Archive, full-bleed `--wine` 3-phase Programme, interactive 2-mode Participation preview, and 2-column Venue logistics.
- Motion uses straight X/Y translations, `scaleX` architectural hairlines (including the header reading-progress bar), and restrained opacity fades via lazy-loaded GSAP ScrollTrigger and `LazyMotion`, keeping the hero mural immediately painted (`opacity: 1`) and respecting `prefers-reduced-motion: reduce`.
