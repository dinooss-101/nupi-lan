# ADR-0001: Motion, Micro-Animations, and GSAP Boundaries

**Status:** Accepted (Variant C — GSAP Chronicle folded into production)  
**Date:** 2026-12-08

## Context

The Nupi Lan 2026 website requires refined micro-animations and immersive editorial storytelling (potentially using GSAP alongside Motion and CSS) while strictly honoring [CTO_DIRECTIVE_2175484f.md](../../public/assets/aistudio/CTO_DIRECTIVE_2175484f.md), `editorial-ui`, and `motion-accessibility`:

- Static content must remain readable and visible (`opacity: 1`) if JavaScript fails or before hydration.
- `prefers-reduced-motion: reduce` must disable motion transitions and scroll-linked choreography.
- Geometry must remain strictly straight-lined (`0px` corner radius, straight X/Y translations, `scaleX` hairline draws, opacity fades; no curved paths, blobs, glassmorphism, or scrolljacking).
- Hero LCP image (`Women of Resolve: Manipuri Harvest Mural`) must render immediately without being hidden behind an entrance delay.

## Decision

1. **Lazy-loaded GSAP seam (`src/lib/motion/gsapChronicle.ts`)**: `gsap` and `gsap/ScrollTrigger` are imported dynamically (`import('gsap')`, `import('gsap/ScrollTrigger')`) only when the GSAP storytelling layer is active and `prefers-reduced-motion` is not `reduce`. Production bundles do not pay GSAP's parse/execution cost on the critical path.
2. **Data-attribute choreography hooks**: Sections expose clean semantic `data-motion-*` attributes (`data-motion-hero`, `data-motion-rule`, `data-motion-stagger`, `data-motion-plate`, `data-motion-portrait`, `data-motion-phase`) rather than coupling section markup directly to GSAP or Motion internals.
3. **Production adoption of GSAP Chronicle (`MotionStage` + `LazyMotion`)**: Following prototype comparison, Variant C (lazy-loaded GSAP ScrollTrigger chronicle + `LazyMotion` `domAnimation` micro-transitions + `0px`-radius CSS micro-interactions) is adopted as the production architecture, with throwaway prototype switcher code removed.

## Consequences

- Switching or tuning GSAP choreography stays isolated to `src/lib/motion/`.
- `pnpm verify` passes cleanly with GSAP code-split out of the initial entry chunk (`gsap`, `ScrollTrigger`, and `gsapChronicle`), and `verify-content.ts` enforces zero `rounded-*` classes.
