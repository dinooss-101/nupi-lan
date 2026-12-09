# Verification & Test Evidence — Nupi Lan 2026 (Phase 0 & Phase 1)

**Date:** 7 December 2026  
**Scope:** Phase 0 (asset/document audit, plan, release gates) and Phase 1 (responsive static editorial frontend). No backend registration writes, Google Workspace credentials, billing, or deployment executed.

## 1. Automated Checks Run
- **Manifest & Content Verification (`npx --yes tsx scripts/verify-content.ts`)**: **PASS**
  - Verified 35/35 supplied asset SHA-256 hashes against `manifest_297d8479.json`.
  - Verified exact 11/11 programme entries (IDs, IST times, labels, phases) against `event.seed_cea99c65.json`, including both women's races at `11:00`.
  - Verified exact 23/23 archival portraits against `portraits_810d75be.json` (including both committee-requested corrections; slot 20 O. Mukhi Devi absent).
  - Verified 0 `rounded-sm|md|lg|xl|2xl|full` classes in `src/`, 0 unapproved flyer phone numbers leaked, and 0 forbidden runtime dependencies (`@google/genai`, Firebase, Supabase) imported.
- **Unit Tests (`npx --yes tsx --test tests/unit/event-data.test.ts tests/unit/time.test.ts`)**: **PASS (6/6)**
  - `EVENT_CONFIG` 11-item schedule parity & dual `11:00` women's slot test.
  - `PORTRAIT_RECORDS` 23-item parity, committee caption corrections, and O. Mukhi Devi omission test.
  - Unresolved publication gates & closed registration defaults test.
  - Disk resolution test for hero mural, 3 official logos, and 4 documentary historical plates.
  - `Asia/Kolkata` (IST) lifecycle boundary tests (`upcoming`, `event-day`, `past`).
  - On-day schedule-only indicator test across pre-start, dual `11:00` slot, and `15:00` closing slot.
- **Typecheck / Lint / Production Build (`npm run verify`)**: **PASS** (recorded from final post-edit run).

## 2. Headless Chromium Visual & Functional Audit (`playwright-cli`)
- **Fonts loaded:** Self-hosted WOFF2 `Cormorant Garamond` (600, 600 italic, 700) and `Manrope` (400, 500, 600) — strictly 2 font families.
- **Desktop `1440×900`:**
  - Horizontal overflow: `false` (`scrollWidth: 1440`, `innerWidth: 1440`).
  - Computed non-zero `border-radius` elements across `header, nav, section, footer, button, a, input, select, figure, img`: `0`.
  - Programme entries rendered: `11`.
  - Archival portraits: `8` initial preview -> `23` after clicking `View all 23 archival records`.
  - Total rendered images (`1` hero mural + `4` documentary plates + `23` portraits + `3` footer emblems = `31`): `0` broken (`naturalWidth > 0` for all 31).
  - Lightbox dialog: opens on portrait click, displays committee correction note (`Bamon Indumukhi Devi` -> `Eigyabok Indumukhi Devi`), computed `borderRadius: "0px"`, closes cleanly on `Escape`.
  - Participation section: tab switches cleanly to `Register for a competition`, category rule selector works, submit button strictly `disabled`, release gates accordion expands cleanly.
  - Console errors: `0`; warnings: `0`.
- **200% Zoom (`720×450` CSS viewport at 1440px screen):**
  - Horizontal overflow: `false` (`scrollWidth: 720`, `innerWidth: 720`).
- **Mobile `390×844`:**
  - Horizontal overflow: `false` (`scrollWidth: 390`, `innerWidth: 390`).
  - Combined sticky chrome (`header` 60px + `MobileActionBar` 54px border-box = `114px`): `13.5%` of `844px` viewport (under 15% cap).
  - Mobile menu drawer opens cleanly and closes on `Escape`.
- **Narrow Mobile `320×568`:**
  - Horizontal overflow: `false` (`scrollWidth: 320`, `innerWidth: 320`).
  - Hero copy, CTAs, and `Venue & directions (Delhi)` wrap cleanly with no text over faces.

## 3. Defects Caught & Fixed Between Round 1 and Round 2
1. Footer emblems (`NUPI`, `DMCC`, `MSAD`) had `loading="lazy"` and rendered blank in a fast full-page capture -> switched the 3 small emblems to `loading="eager"` and confirmed crisp rendering in Round 2.
2. Persistent expand-icon corner badges overlapped top-right corners of archival portraits -> restricted badge visibility to hover/focus-visible only.
3. Mobile header height `56px` left minimal clearance around the focused `44px` menu button at `320px` -> adjusted mobile header to `60px` and shortened hero venue link label to `Venue & directions (Delhi)`.
4. Tightened desktop hero vertical padding so the 4-column `EventStrip` sits cleanly above the `900px` fold.

## 4. Open Blockers / Not Verified Yet (Deferred to Phases 2–5)
- Google Docs manual snapshot sync and static HTML prerendering (Phase 2).
- Private Google Sheets service-account registration handler, Zod validation, and abuse/idempotency tests (Phase 3).
- Approved Google Maps pin, verified contacts, downloadable programme/ICS, and axe-core / Lighthouse mobile throttling audit (Phases 4–5).
- Committee sign-off on all 8 open publication gates (`event.seed.json` `publicationGates`).

## 5. Motion Chronicle, Antislop Audit & pnpm Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`)**: **PASS**
  - **Content verification (`scripts/verify-content.ts`)**: **PASS** — 35 manifest SHA-256 hashes, 11 exact programme rows, 23 archival portraits, 4 historical plates, 0 `rounded-*` violations, 0 unapproved contacts.
  - **Unit tests (`tests/unit/*.test.ts`)**: **PASS (9/9)** — existing 6 data/time tests plus 3 tests in `tests/unit/motion-chronicle.test.ts` covering non-DOM `isReducedMotionPreferred()`, GSAP dynamic-import isolation + throwaway prototype removal, and `pnpm`-only `package.json` scripts.
  - **Production build (`vite build`)**: **PASS** (`986ms`, 520 modules) — `dist/assets/index-TWf5w9Xs.js` (`454.04 kB` / `139.20 kB` gzip) with lazy chunks `gsap-C2W12wA9.js` (`70.35 kB`), `ScrollTrigger-Dg2oAicK.js` (`42.83 kB`), and `gsapChronicle-DPMY34BE.js` (`2.09 kB`).
- **Antislop & Contrast Audit**:
  - Verified palette ratios via `contrast-check.py` (`--ink` on `--paper`: `13.88:1`, `--wine` on `--paper`: `9.94:1`, `--muted` on `--paper`: `6.35:1`, `--white` on `--wine`: `10.83:1`, `--control-border` on `--paper`: `3.99:1` non-text boundary).
  - Removed all 11 em-dash (`—`) occurrences from `src/` and tightened code comments; added `DESIGN.md` (`ENERGY 2 / RHYTHM 3 / MOTION 2`) and `<!-- antislop:start -->` pointer in `AGENTS.md`.
- **Live Preview Click-Through (`http://127.0.0.1:4173/`, browser QA subagent)**: **PASS**
  - **Desktop (`1440×900`)**: 0 console errors, 0 failed HTTP requests, 31/31 rendered images after expanding archive, 0 overflowing sections (`bodyWidth: 1425px`), 0 rounded-corner utility classes or non-zero inline radii across 92 audited elements, 5/5 header nav links scrolling cleanly, documentary plate dialog open/Escape close, 8 → 23 Ima portrait expansion with 0 hidden figures, portrait lightbox Next/Prev/Escape, Participation tab switch + 4-option `<select>` rule update + disabled submit button, 2/2 tested release-gate accordions expanding/collapsing, and `[data-motion-progress]` updating smoothly on scroll.
  - **Mobile (`390×844` and `320×568`)**: 0 overflowing visible elements (`375px` and `305px` body widths), `#mobile-nav-drawer` opening with all 6 links and closing via `Escape` and close button, and `MobileActionBar` (`53px` tall) clearing the footer cleanly.

## 6. End-to-End UX, shadcn radix-lyra, Asset & Accessibility Transformation (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`)**: **PASS**
  - **Content verification (`scripts/verify-content.ts`)**: **PASS** — 35 manifest SHA-256 hashes, 11 exact programme rows, 23 archival portraits, 4 historical plates, 0 `rounded-*` violations, 0 unapproved contacts.
  - **Unit tests (`tests/unit/*.test.ts`)**: **PASS (9/9)**.
  - **Bundle & Asset Gains**:
    - Generated `public/assets/optimized/hero_mural.webp` (`517,618` bytes vs `3,577,410` bytes PNG, **-85.5%**) while keeping `public/assets/aistudio/` SHA-256 assets untouched.
    - Scoped Tailwind v4 (`source("../src")`, `@source not "../.agents"`) and Latin-only `@fontsource` imports: production CSS cut from `82.46 kB` (`25.25 kB` gzip) down to `37.07 kB` (`7.75 kB` gzip), eliminating 50+ unused non-Latin font files.
- **Impeccable Detector (`impeccable.cmd detect`)**:
  - `detect --json src`: **0 findings** (`[]`).
  - `detect --json dist/index.html`: `gradient-text` CSS leak **eliminated**; only intentional `cream-palette` warning on `--paper` (`rgb(246, 243, 237)`).
- **Live Transformed Browser Verification (`http://127.0.0.1:4173/`, Desktop `1440×900` + Mobile `390×844` / `320×568`)**: **PASS**
  - **Desktop**: 0 console errors, 0 failed network requests (17/17 HTTP 200, `hero_mural.webp` loaded), 0 horizontal overflow, 0 non-square radii; History timeline rail + `yearLabel` badges + touch `"Inspect"` labels + plate dialog `Next`/`ArrowRight`/`ArrowLeft`/`Escape`; Imas `11 + 1 = 12` balanced collapsed grid expanding to `24` (`23` portraits + `"Known and unknown"`) + lightbox arrow keys; `Programme` Phase 02 sports CTA auto-activating `Register for a competition` tab; clickable category cards synced with Radix `Tabs` keyboard navigation; collapsed `"Committee pre-launch status"` disclosing all 8 gates.
  - **Mobile (`390×844` & `320×568`)**: Hero mural visible immediately under `<h1>` above the fold, 0 horizontal overflow, 0 clipped button labels across 21 visible controls, and `MobileActionBar` hiding (`aria-hidden="true"`) inside `#participate`/`#visit` and reappearing at `#history`.

## 7. Registration Seam TDD, Print Programme & Final Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`)**: **PASS**
  - **Unit & Integration Tests (`tests/unit/*.test.ts`, `tests/integration/*.test.ts`)**: **PASS (17/17)** — added 4 schema/eligibility/formula-sanitization unit tests (`tests/unit/registration-schema.test.ts`) and 4 server registration handler integration tests (`tests/integration/registration-handler.test.ts`) covering `REG-01` through `REG-04` (closed-gate `403`, 21-column row creation `201`, idempotent retry `200`, mismatch conflict `409`, oversized `413`, honeypot `403`, bad origin `403`, invalid phone `422`, and ambiguous store outcome `202` with zero PII leakage).
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** (35/35 SHA-256 hashes, 11 programme rows, 23 portraits, 4 historical plates, 0 `rounded-*` violations, 0 unapproved contacts, 0 forbidden runtime dependencies).
  - **Impeccable Detector (`impeccable.cmd detect`)**: `src/` returned `[]` (0 findings); `dist/index.html` returned only the intentional `cream-palette` warning on `--paper`.

## 8. Google Docs Sync, Prerender SEO, Responsive Hero, Preview API & E2E Audit (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** — `35` manifest SHA-256 hashes, `11` exact programme rows, `23` archival portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts.
  - **Unit & Integration Tests (`pnpm test`, `tests/unit/*.test.ts tests/integration/*.test.ts`)**: **PASS (`23/23`, `0` fail, `1418.60ms`)** — added `tests/unit/docs-sync.test.ts` (3 tests for valid template parsing, unknown section snapshot preservation, and HTML/oversized/unallowlisted URL rejection) and `tests/unit/links.test.ts` (3 tests for withheld unapproved Maps/WhatsApp URLs, IST `.ics` generation omitting `DTEND`, and safe share links).
  - **Production Build & Static Prerender (`vite build && tsx scripts/prerender.ts`)**: **PASS** — `647` modules (`1.29s`); initial entry JS `dist/assets/index-Dgr015Jm.js` `509.99 kB` (`153.73 kB` gzip, under `180 KB` budget), lazy chunks `registration-BxKhZ2gi.js` (`25.75 kB` gzip), `gsap-C2W12wA9.js` (`27.57 kB` gzip), `ScrollTrigger-Dg2oAicK.js` (`17.57 kB` gzip), `gsapChronicle-ystd7r0U.js` (`0.75 kB` gzip); CSS `37.75 kB` (`7.88 kB` gzip, under `45 KB` budget); prerendered `81,179` chars static HTML into `dist/index.html`.
  - **E2E Contracts (`pnpm test:e2e`, `tests/e2e/site-contracts.test.ts`)**: **PASS (`4/4`, `0` fail, `1515.58ms`)** — verified prerendered `<h1>`, `1904`/`1939` chronology, all `11` programme entries, `23` portraits, `Event` JSON-LD (`startDate: "2026-12-12T10:00:00+05:30"`, omitted `endDate`), zero leaked flyer phone numbers or server secrets across `dist/`, mobile WebP sizes (`hero_mural_640.webp` `79,504 B`, `hero_mural_960.webp` `203,640 B`), fail-closed `503` + security headers on missing Sheets env, and full HTTP round-trip `201 -> 200 -> 409 -> 422` in demo preview server.
- **Impeccable Detector (`impeccable.cmd detect --json src`)**: `[]` (`0` findings).
- **Live Browser Preview (`http://127.0.0.1:4173/`, `Final Production Preview Auditor` on `1440×900` & `390×844`)**: **PASS** — `17/17` HTTP `200 OK`, `hero_mural_640.webp` loaded cleanly on mobile (`333×249.75`) and `hero_mural_960.webp` on desktop (`725.25×543.94`), `Event` JSON-LD present, `.ics` download (`delhi-nupi-lan-2026.ics`) triggered cleanly, `https://wa.me/?text=` share link verified, disabled registration/maps gates preserved, CSS restricted to `0px` radii, and zero horizontal overflow at both widths.

## 9. Venue Pin Unlock & Google Maps Integration Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`26/26`, `0` fail, `1186.52ms`)** — added `tests/unit/maps.test.ts` (`3` tests for universal `api=1` URLs, `Maps Embed API` `place`/`directions` attribution `gmp_git_agentskills_v1`, `+` Plus Code encoding, and coordinate formatting) and updated `event-data.test.ts` / `links.test.ts` for confirmed venue pin + `7/8` remaining pending gates.
  - **Production Build & Prerender (`pnpm build`)**: **PASS** (`927ms`, `649` modules, prerendered `86,985` chars into `dist/index.html`, initial JS `155.09 kB` gzip, CSS `7.95 kB` gzip).
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1298.51ms`)** — confirmed `M5VX+MXX`, `https://maps.app.goo.gl/jMRM7NmNkiN83x5H9`, `Open Google Maps directions`, and JSON-LD `GeoCoordinates` in prerendered `dist/index.html`.
- **Impeccable Detector (`impeccable.cmd detect --json src`)**: `[]` (`0` findings).
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Venue Map QA Verifier` on `1440×900` & `390×844`)**: **PASS** — `EventStrip` and `#visit` confirmed address/GPS coordinates rendered cleanly, typing `"GTB Nagar Metro Station, Delhi"` + selecting `driving` dynamically updated `Open Google Maps directions` (`api=1`), `View venue pin` linked to `https://maps.app.goo.gl/jMRM7NmNkiN83x5H9`, `#participate` showed `7 of 8 approvals pending` with `Exact Delhi venue entrance & map pin Confirmed` while keeping forms locked, `0` console errors, and `0` horizontal overflow at desktop and mobile viewports.

## 10. Ponytail Audit Remediation Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`29/29`, `0` fail, `1467.92ms`)** — added `tests/integration/google-sheets-store.test.ts` (mocking `globalThis.fetch` with ephemeral RSA keypair to verify Sheets `200`/`409` conflict matching on `Registrations!A2:M`, `429`->`202` / `403`->`503` append outcomes, `sanitizeFormulaPrefix` in `buildCanonicalRow`, `api/register.ts` early `503` headers, and `fetchApprovedGoogleDoc` `403` handling) plus expanded `tests/integration/registration-handler.test.ts` for missing `Origin`, `guestCountMax`, Turnstile enforcement, `createBurstRateLimiter` `429`, and lookup failure `503`.
  - **Build & E2E Contracts (`pnpm build`, `pnpm test:e2e`)**: **PASS** (`880ms` Vite build with 0 `__dirname` warnings, `86,985` chars prerendered; `4/4` E2E tests passed, `0` failed, `1041.83ms`).
- **Impeccable Detector (`impeccable.cmd detect --json src`)**: `[]` (`0` findings).

## 11. Post-Audit Hardening & Mobile Hero Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`32/32`, `0` fail, `1525.45ms`)** — added `tests/unit/registration-client.test.ts` (`3` tests for `createSubmissionId`, `submitRegistration` `201/200/202/409/422/429/503`/network throw, and `copyTextSafely` safe fallback) and updated `tests/integration/google-sheets-store.test.ts` to assert two-step `Registrations!B2:B` -> single-row `Registrations!A<row>:M<row>` reads.
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1615.43ms`)** — includes JSON `413 PAYLOAD_TOO_LARGE` (`Cache-Control: no-store`) test against `server/preview.ts` on `>16 KiB` bodies.
- **Impeccable Detector**: `detect --json src` returned `[]` (`0` findings); `kicker-above-heading` warnings eliminated cleanly from `dist/index.html`.
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Post-Audit Chromium QA Auditor` on `1440×900` & `390×844`)**: **PASS** — verified Desktop Hero side-by-side layout, inline `Phase 01/02/03` Programme headings, flattened `#visit` Plus Code/GPS panel + aligned `Copy / share link` button, Mobile `390×844` Hero `<h1>` + description + CTAs + full mural + caption all fitting above the fold above `MobileActionBar`, working clipboard feedback on `#visit`, `0` horizontal overflow, and `0` console/page errors.

## 12. Google Form Fallback, Responsive/Print/Demo QA & Final Baseline Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS** (executed after final schema/validation edit)
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** — `35` manifest SHA-256 hashes, `11` exact programme rows, `23` archival portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts.
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`33/33`, `0` fail, `1685.74ms`)** — added `getApprovedFallbackFormUrl` allowlist tests in `tests/unit/links.test.ts` and custom consent validation error assertion (`"Please confirm consent before submitting."`) in `tests/unit/registration-schema.test.ts`.
  - **Production Build & Prerender (`pnpm build`)**: **PASS** (`650` modules in `1.12s`, `86,603` chars prerendered into `dist/index.html`, initial entry JS `516.85 kB` / `155.82 kB` gzip, CSS `37.92 kB` / `7.93 kB` gzip).
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1110.78ms`)**.
- **WCAG Contrast Verification (`antislop-human/contrast-check.py`)**: **PASS** — `#252522`/`#F6F3ED` (`13.88:1`), `#6B2330`/`#F6F3ED` (`9.94:1`), `#61574F`/`#F6F3ED` (`6.35:1`), and `#FFFDF8`/`#6B2330` (`10.83:1`) all pass AA normal (`4.5:1`) and large (`3.0:1`).
- **Live Browser QA (`Responsive Print and Demo QA Auditor`)**:
  - **Production Preview (`http://127.0.0.1:4173/`)**: `0` console/page errors and `0` horizontal overflow across `320×568` (`305px`), `768×1024` (`753px`), `1920×1080` (`1905px`), and `720×450` (`705px`, `200%` zoom equivalent; bottom `Venue & directions (Delhi)` link sits behind fixed `MobileActionBar` at `450px` viewport height until scrolled). Semantic landmarks (`header`/`main`/`footer`) and heading hierarchy (`1` `h1`, `5` `h2`, `10` `h3`, zero skipped levels) confirmed; `#programme` `@media print` hide/high-contrast CSS rules verified in bundled CSS (sandbox lacks `emulateMedia` API).
  - **Demo Registration Flow (`http://127.0.0.1:3002/?demo=registration#participate`)**: Verified `"Demo preview"` mode, focus jump on validation error, valid Attendance HTTP `201` submission (`"Your registration has been received."`), Competition tab state isolation, and server-side HTTP `422` response on age `40`. Surfaced raw Zod error on unchecked consent (`"Invalid input: expected true"`), subsequently fixed in `src/lib/validation/registration.ts` and covered in unit tests.

## 13. Hero Typing Animation Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** — `35` manifest SHA-256 hashes, `11` programme rows, `23` portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts.
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`36/36`, `0` fail, `2879.57ms`)** — added `tests/unit/typing-animation.test.ts` (`3` SSR/accessibility tests confirming `initialFull` immediate render, `initialFull={false}` empty start, and `Hero` `<h1>` `"Their courage"` + `"lives in us."` + `sr-only` output).
  - **Production Build & Prerender (`pnpm build`)**: **PASS** (`651` modules in `1.03s`, `86,862` chars prerendered into `dist/index.html`, initial JS `519.72 kB` / `156.98 kB` gzip, CSS `38.34 kB` / `8.05 kB` gzip).
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1245.39ms`)**.
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Hero Typing Animation Browser Auditor` on `1440×900` & `320×568`)**: **PASS** — verified multi-word cycle (`"lives in us."` -> `"unites Delhi."` -> `"endures today."`), `0px` vertical layout shift across 17 timed samples (`1440×900`: `h1` height `159.64px`, `Register` CTA `y=442.02px`; `320×568`: `h1` height `82.34px`, `Register` CTA `y=324.52px`), `0` horizontal overflow, and `0` console/page errors.

## 14. Firebase Spark Static Hosting & Security Header Verification (2026-12-08)
- **CLI & Project Binding (`firebase login:list`, `firebase use`, `firebase hosting:sites:list --project nupi-lan`)**: **PASS** — confirmed `ramodino665@gmail.com` logged in, active default project `.firebaserc` -> `nupi-lan`, and Hosting default site `https://nupi-lan.web.app` (`appId: 1:404950202240:web:168f066b0a7c0a687e3365`).
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS** (`36/36` unit/integration, `4/4` E2E, `35` SHA-256 asset hashes, `0` `rounded-*` violations, `0` unapproved contacts, `0` Firebase SDK imports).
- **Local Firebase Hosting Emulator (`firebase emulators:start --only hosting --project nupi-lan`)**: **PASS** — live HTTP verification at `http://127.0.0.1:5000/` and `/robots.txt` caught that `superstatic` omitted headers under `"source": "**"`; updating `firebase.json` header matcher to `"regex": ".*"` verified HTTP `200`, prerendered hero markup, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and the exact `Content-Security-Policy`. No live deployment executed (`registration.open` stays `false`).

## 15. Full-Page Redesign, SSR Contract, Contrast & Interactive Chromium Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS**
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** — `35` manifest SHA-256 hashes, `11` exact programme rows, `23` archival portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts.
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`39/39`, `7` suites, `0` fail, `2643.30ms`)** — added `tests/unit/magicui-editorial.test.ts` (`3` SSR & geometry tests for `NumberTicker`, `TextAnimate`, `BlurFade`, `StripedPattern`, and `ArchivalLens`).
  - **Production Build & Prerender (`pnpm build`)**: **PASS** (`657` modules in `799ms`, `98,500` chars prerendered into `dist/index.html`, initial JS `538.86 kB` / `163.01 kB` gzip under `180 KB` budget, CSS `41.06 kB` / `8.46 kB` gzip).
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1010.04ms`)**.
- **WCAG Contrast Verification (`antislop-human/contrast-check.py`)**: **PASS** — `#252522`/`#F6F3ED` (`13.88:1`), `#6B2330`/`#F6F3ED` (`9.94:1`), `#61574F`/`#F6F3ED` (`6.35:1`), `#FFFDF8`/`#6B2330` (`10.83:1`), `#FFFDF8`/`#5A1C27` (`12.67:1`), and `#252522`/`#FFFDF8` (`15.12:1`).
- **Live Interactive Chromium QA (`http://127.0.0.1:4173/`, `Redesigned Page Interactive QA Auditor` on `1440×900` & `320×568`)**: **PASS** — `0` console/page errors, `0` failed requests (`0` of `50`), `0` horizontal overflow (`1425px` desktop / `305px` mobile), verified `Plate 00` Hero mat + `TypingAnimation` loop, `01..04` `EventStrip`, `#history` `Plate 01` lightbox + `Center loupe` toggle (`aria-pressed="true"`) + `Escape` close, `#imas` `23` portrait expansion + `Sara Bibi` lightbox `Center loupe` toggle, `#programme` -> `#participate` deep link, card `02` selection (`aria-pressed="true"`), release-gate accordion toggle, `#visit` clipboard feedback, and `320×568` mobile drawer open/Escape close.

## 16. Borderless Archive Galleries & Tribute Tile Responsive Verification (2026-12-08)
- **`pnpm verify` (`lint`, `typecheck`, `content:verify`, `test`, `build`, `test:e2e`)**: **PASS** (executed after final `Memorial.tsx` spacing fix)
  - **Content Verification (`scripts/verify-content.ts`)**: **PASS** — `35` manifest SHA-256 hashes + all `27` borderless `croppedSrc` assets on disk (`plate-01..04.webp`, `ima-01..24.webp`), `11` programme rows, `23` portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts.
  - **Unit & Integration Tests (`pnpm test`)**: **PASS (`39/39`, `7` suites, `0` fail, `2821.08ms`)**.
  - **Production Build & Prerender (`pnpm build`)**: **PASS** (`657` modules in `887ms`, `91,595` chars prerendered into `dist/index.html`, initial JS `541.66 kB` / `163.43 kB` gzip, CSS `43.69 kB` / `8.82 kB` gzip).
  - **E2E Contracts (`pnpm test:e2e`)**: **PASS (`4/4`, `0` fail, `1181.43ms`)**.
- **WCAG Contrast Verification (`antislop-human/contrast-check.py`)**: **PASS** — `#FFFDF8` scrim ink against `#282422` blended bottom background (`15.13:1` AA/AAA normal & large).
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Borderless Archive Gallery Browser Auditor`)**: **PASS** — verified `0` console errors, `0` failed asset loads across all 27 borderless WebP crops + lightbox `"View original plaque scan"` toggles (`Plate 01` & `Record 08`), `0` horizontal overflow at `320×568` (`305px`), and `1280×720` (`footerBottom 618.03 <= tileBottom 632.05`, `14.02px` bottom clearance) & `1440×900` confirmation that the `"Known and unknown"` tribute tile displays all copy with zero clipping.

## 17. Hero Artwork Replacement (`hero-image.png`) & Verification (2026-12-08)

- **Regenerated Hero WebP / OG Derivatives (`public/assets/optimized/`):** `hero_mural_640.webp` (`82,818` bytes < `150,000` budget), `hero_mural_960.webp` (`202,154` bytes < `350,000` budget), `hero_mural.webp` (`462,024` bytes, `1448×1086`), and `og_mural_1200x630.jpg` (`259,307` bytes, `1200×630`).
- **Full Suite (`pnpm verify`)**: **PASS** — `pnpm lint` & `pnpm typecheck` (`tsc --noEmit`) clean; `pnpm content:verify` passed (`35` manifest SHA-256 hashes, `11` exact programme rows, `23` archival portraits, `4` historical plates, `0` `rounded-*` violations, `0` unapproved contacts); `pnpm test` (`39/39` pass across `7` suites, `0` failures); `pnpm build` (`657` modules in `1.28s`, initial JS `541.67 kB` / `163.44 kB` gzip < `180 kB`, CSS `43.69 kB` / `8.82 kB` gzip, prerendered `91,633` chars into `dist/index.html`); `pnpm test:e2e` (`4/4` pass across `2` suites).
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Hero Image Browser Auditor`)**: **PASS** — verified `0` console errors and `0` failed network requests (`HTTP 200` on `hero_mural_960.webp` at `1440×900` and `hero_mural_640.webp` at `320×568`). Confirmed clean 4:3 Hero frame geometry (`695.25×521.44` px on desktop, `253×189.75` px on mobile), zero horizontal overflow (`1425px` desktop body width, `305px` mobile body width), and visual Hero inspection confirming the restored Nupi Lan resistance relief illustration inside `Plate 00 · Commissioned Mural`.


## 18. Zinc + Rose (`radix-lyra`) Redesign, Bolded UI & Hero Layout Rebalance (2026-12-08)

- **WCAG Contrast Verification (Python sRGB luminance check):** **PASS** — `#09090B` on `#FAFAFA` (`19.06:1`), `#09090B` on `#FFFFFF` (`19.90:1`), `#4B4B53` / `#52525B` muted text (`>7.2:1`), `#BE123C` on `#FFFFFF` (`6.29:1`), `#FFFFFF` on `#BE123C` (`6.29:1`), `#FFFFFF` on `#881337` (`9.57:1`), `#FFFFFF` on `#4C0519` (`15.64:1`).
- **Full Suite (`pnpm verify`)**: **PASS** — `pnpm lint` & `pnpm typecheck` (`tsc --noEmit`) clean; `pnpm content:verify` passed (`35` manifest SHA-256 hashes, `11` exact programme rows, `23` portraits, `4` plates, `0` `rounded-*` violations, `0` unapproved contacts); `pnpm test` (`39/39` pass across `7` suites, `0` failures); `pnpm build` (`657` modules in `912ms`, initial JS `542.15 kB` / `163.85 kB` gzip < `180 kB`, CSS `50.54 kB` / `9.88 kB` gzip, prerendered `93,316` chars in `dist/index.html`); `pnpm test:e2e` (`4/4` pass across `2` suites).
- **Live Browser Verification (`http://127.0.0.1:4173/`, `Zinc Rose Redesign Visual Auditor`)**: **PASS** — verified `0` console errors, `0` failed requests (`50` requests total, `18/18` initial HTTP `200`), zero horizontal overflow at `320×568` (`305px` across `body`, `header`, `#main-content`, all 7 sections, `footer`), confirmed decorative straight line removed from Hero eyebrow, and confirmed complete above-the-fold fit at `1440×900` (`header` `0..76`, `Hero` `76..733.64`, Plate 00 `<img>` `496×372` inside `530×529.64` `<figure>`, `EventStrip` all 4 columns `733.64..869.98 <= 900px`).
- **Hero Top Padding Refinement (`Hero.tsx`, `pt-12 sm:pt-16 lg:pt-24 xl:pt-28`, `Plate 00 max-w-[500px]`):** Re-ran **`pnpm verify`** after the padding edit — **PASS** (`tsc --noEmit`, `content:verify` `35` hashes / `0 rounded-*`, `39/39` unit/integration tests, Vite build `865ms` / `542.19 kB` / `163.87 kB` gzip JS / `93,349` chars prerendered, `4/4` E2E tests). Browser subagent re-screenshot hit `RESOURCE_EXHAUSTED (429)` on `flash`, so the post-padding screenshot check was deferred cleanly.


## 19. Macroscope PR #2 Findings Fixed & Localhost Vite Dev Recovery (2026-12-09)

- **Localhost (`:3000`) Tailwind CSS Root Cause & Fix:** Replaced stale `PID 12208` (running since 15:24 across prior branch operations and returning uncompiled `@media source("../src")` rules without utility classes) with a fresh `pnpm dev` instance verifying `64,796` bytes compiled CSS containing `.flex` and `.sr-only` with `0` uncompiled `@theme default` directives.
- **Macroscope PR #2 Fixes Verified:**
  1. `src/sections/Participation.tsx` (`882-883` + right-column category buttons): Locked competition category selection across `<select>` and right-column category cards while submitting or while a confirmed/already-received/unconfirmed competition outcome is active.
  2. `src/sections/Participation.tsx` (`403`): Preserved exact submitted payload (`pendingRetryPayloads`) when `submitRegistration` returns `202 unconfirmed`, disabled mutable draft inputs during retry lock, and added `"Start fresh with new token"` reset alongside `"Retry with same confirmation token"`.
  3. `server/registration/handler.ts` (`54`): Evicted expired client rate-limit buckets on every `check()` and bounded `buckets` at `10,000` entries.
  4. `server/registration/handler.ts` (`333`) & `server/registration/store.ts`: Added per-`(store, submissionId)` `withSubmissionLock` async mutex around `findBySubmissionId` + `appendRow` plus idempotent duplicate detection inside `InMemoryRegistrationStore.appendRow`.
- **Full Suite (`pnpm verify`)**: **PASS** — `tsc --noEmit` clean; `content:verify` passed (`35` hashes, `0 rounded-*` violations); `pnpm test` (`41/41` pass across `7` suites, `0` failures, including 2 new tests for concurrent `submissionId` serialization and expired rate-limit bucket eviction); `pnpm build` (`657` modules in `1.32s`, initial JS `543.12 kB` / `164.06 kB` gzip < `180 kB`, CSS `50.68 kB` / `9.91 kB` gzip, `93,541` chars prerendered); `pnpm test:e2e` (`4/4` pass across `2` suites).

## 20. Per-Mode Registration Drafts & Retry Recovery Hardening (2026-12-09)

- **Fixes (`src/sections/Participation.tsx`):**
  - Replaced shared `draft` state with per-mode `drafts` (`attendance` and `competition`) and rendered locked inputs from `pendingRetryPayloads[currentMode]` so retrying an unconfirmed entry never displays cross-tab field edits.
  - Preserved `pendingRetryPayloads[mode]` and uncertain recovery controls on transient `rate_limited`, `unavailable`, `network_error`, or `validation_error` retries; exposed `"Start fresh with new token"` inside `conflict` error banners as well.
- **Full Suite (`pnpm verify`)**: **PASS** — `tsc --noEmit` clean; `content:verify` passed (`35` hashes, `0 rounded-*` violations); `pnpm test` (`41/41` pass across `7` suites, `0` fail); `pnpm build` (`657` modules in `1.13s`, initial JS `544.05 kB` / `164.24 kB` gzip, CSS `50.68 kB` / `9.91 kB` gzip, `93,541` chars prerendered into `dist/index.html`); `pnpm test:e2e` (`4/4` pass across `2` suites).

## 21. Hosting Bundle Sanitization (`dist/assets/aistudio` Pruning) (2026-12-09)

- **Root Cause Fixed (`scripts/prerender.ts`, `firebase.json`, `tests/e2e/site-contracts.test.ts`):** Vite copies all of `public/` into `dist/`, which previously included 22 non-runtime files inside `dist/assets/aistudio/` (internal directives, seed JSONs containing unapproved flyer phone numbers, `.env.example`, and unused poster/mockup images).
- **Fix:** Added `pruneUnreferencedDistAistudioAssets()` in `scripts/prerender.ts` to retain strictly the 30 runtime-referenced `approved.ts` images (`pruned 22 non-runtime files from dist/assets/aistudio`), reinforced `firebase.json` `hosting.ignore`, and expanded `tests/e2e/site-contracts.test.ts` to scan all `.html|.js|.css|.md|.json|.csv|.txt|.example` files across `dist/`.
- **Full Suite (`pnpm verify`)**: **PASS** — `tsc --noEmit` clean; `content:verify` (`35` hashes intact on `public/assets/aistudio/`, `0 rounded-*`); `pnpm test` (`41/41`, `7` suites); `pnpm build` (`2.85s`, `93,541` chars prerendered, `22` files pruned); `pnpm test:e2e` (`4/4`).

## 22. Post-Merge `main` CTO Verification, Browser QA & Hosting Emulator Audit (2026-12-09)

- **Merged `main` Full Suite (`9f2ba65`, `pnpm verify`)**: **PASS** — `pnpm lint` & `pnpm typecheck` (`tsc --noEmit`) clean; `pnpm content:verify` passed (`35` manifest SHA-256 hashes, `11` exact programme rows, `23` portraits, `4` historical plates, `0 rounded-*` violations, `0` unapproved contacts); `pnpm test` (`41/41` pass across `7` suites, `0` fail); `pnpm build` (`657` modules in `1.12s`, initial JS `544.05 kB` / `164.24 kB` gzip < `180 kB`, CSS `50.68 kB` / `9.91 kB` gzip, `93,541` chars prerendered into `dist/index.html`, `22` non-runtime files pruned from `dist/assets/aistudio`); `pnpm test:e2e` (`4/4` pass across `2` suites).
- **Live Browser Production Preview QA (`http://127.0.0.1:4173/`, `Main Branch Production QA Auditor` across `1440×900`, `390×844`, `320×568`)**: **PASS** — completed deferred post-Hero-padding verification cleanly (`0` console errors, `0` failed requests across `49` network requests, `31/31` images rendered with non-zero size, `0` overflowing sections across all 3 viewports, `0` `rounded-*` classes or inline radii across `110` audited elements). Confirmed `1440×900` Hero fold fit (`header` `0..76`, `Hero` `76..759.14`, `EventStrip` 4 columns `759.14..894.16 <= 900`), `#history` plate dialog + `Escape`, `23` Ima expansion, locked `#participate` (`7 of 8 approvals pending`), confirmed Delhi venue (`M5VX+MXX`), and `390×844` / `320×568` `MobileActionBar` + mobile drawer open/`Escape`.
- **Firebase Hosting Emulator (`firebase emulators:start --only hosting --project nupi-lan` on `127.0.0.1:5000`)**: **PASS** — verified `HTTP 200` on `/` (`96,763` chars) and `/robots.txt`, confirmed `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and exact `Content-Security-Policy`, and confirmed `/assets/aistudio/CTO_DIRECTIVE_2175484f.md` resolves via SPA fallback (`text/html`, not exposed markdown).
- **Repo Housekeeping & Live Deployment Guardrails:** Closed superseded `PR #2` and deleted stale local/remote branches (`feat/zinc-rose-hero-redesign`, `feat/full-project-review`, `review-base`), leaving `main` as the single canonical branch. Live Firebase production channel (`https://nupi-lan.web.app`) remains intentionally on standby (not pushed past baseline `03afb63`) pending committee sign-off on the remaining `7 of 8` launch gates in [to-questionnaire-nupi-lan-launch-gates.md](../to-questionnaire-nupi-lan-launch-gates.md) and private Google Workspace secret provisioning.

## 23. Partner & Refreshments Sponsor Logos + Firebase-Only Policy (2026-12-09)

- **Firebase-Only Spark Architecture (`cf2a909`):** Removed `vercel.json` and locked Firebase Spark static Hosting (`https://nupi-lan.web.app`, `$0`) as the sole hosting platform with zero Blaze billing and zero client Firebase SDK dependencies.
- **Official Organization & Sponsor Logos (`public/assets/logo/` -> `public/assets/optimized/logos/*.webp`, `src/content/approved.ts`, `src/config/event.ts`, `src/sections/Footer.tsx`):** Optimized and wired all 5 logos cleanly (`nupi.webp` `9,670` B, `dmcc.webp` `16,096` B, `msad.webp` `10,048` B, `meitei-heritage.webp` `5,186` B, `wari.webp` `3,714` B) showing `Organised by` (`NUPI Delhi`), `Powered by` (`DMCC`, `MSAD`, `Meitei Heritage`), and approved `Refreshments Sponsor` (`Wari` — `"Refreshments partly sponsored by Wari"`), while pruning unreferenced raw `dist/assets/logo/` originals in `scripts/prerender.ts`.
- **Full Suite (`pnpm verify`):** **PASS** — `tsc --noEmit` (`lint`, `typecheck`) clean; `pnpm content:verify` (`35` manifest SHA-256 hashes, `11` programme entries, `23` portraits, `4` plates, `5` optimized logo assets, `0 rounded-*`, `0` unapproved contacts); `pnpm test` (`41/41`, `7` suites); `pnpm build` (`657` modules, `95,138` chars prerendered into `dist/index.html`, `26` unreferenced files pruned from `dist/assets/aistudio`); `pnpm test:e2e` (`4/4`, `2` suites).
- **Live Browser Footer Verification (`http://127.0.0.1:4173/#credits`, `Footer Logo Visual QA Auditor`):** **PASS** — verified `5/5` footer logo images (`HTTP 200 OK`, `56×56` rendered square frames), `0` console errors, `0` failed requests (`34` total), and `0` horizontal overflow across `1440×900` (`bodyWidth: 1425px`) and `320×568` (`bodyWidth: 305px`).

## 24. Competition Copy Refinement & Live Firebase Hosting Deploy (`https://nupi-lan.web.app`) (2026-12-09)

- **Non-Blocking Competition Copy (`src/config/event.ts`, `src/sections/Participation.tsx`):** Updated category guidance (`Organiser guidelines` badge, `"Category & reporting slot"` -> `"Confirmed at check-in"`, desk/check-in phrasing) while preserving all `11` verbatim printed programme labels (`scripts/verify-content.ts`) and keeping unapproved registration (`registration.open = false`) and unverified flyer phone contacts (`contacts.approved = false`) closed.
- **Full Suite (`pnpm verify`):** **PASS** — `tsc --noEmit` (`lint`, `typecheck`), `pnpm content:verify` (`35` hashes, `11` programme entries, `23` portraits, `4` plates, `5` optimized logo assets, `0 rounded-*`, `0` unapproved contacts), `pnpm test` (`41/41`, `7` suites), `pnpm build` (`657` modules, `95,138` chars prerendered into `dist/index.html`, `26` pruned files), and `pnpm test:e2e` (`4/4`, `2` suites).
- **Live Firebase Spark Deploy (`firebase deploy --only hosting --project nupi-lan`):** **PASS** — released `86` static files at `2026-12-09 04:08:13` to `https://nupi-lan.web.app`. Live HTTP verification confirmed `200 OK` (`98,377` chars), `HAS_WARI=True`, `HAS_HERITAGE=True`, `HAS_VENUE=True`, full security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy`), and pruned `/assets/aistudio/CTO_DIRECTIVE_2175484f.md` returning SPA HTML (`text/html`) rather than internal markdown.

## 25. Monumental Archival Indigo, Obsidian & Limestone Palette (2026-12-09)

- **Hero Cache-Busting & Hosting Entry Revalidation (`113fb0d`):** Added `?v=20261209` to Hero `<picture>` WebP/PNG URLs in `src/sections/Hero.tsx` and `Cache-Control: no-cache` on `/` and `/index.html` in `firebase.json` so browsers revalidate immediately across Firebase deploys.
- **Historical Palette Replacement (`src/index.css`, `index.html`, `DESIGN.md`):** Replaced bright Rose/Crimson tokens with **Archival Indigo, Obsidian & Limestone** (`--background: #F6F4EF`, `--foreground: #141413`, `--primary / --wine: #1B365D`, `--primary-hover: #122643`, `--primary-band: #152B4A`, `--primary-deep: #0D1B30`, `--chart-1: #E6B15C` brass on dark surfaces, `--muted-foreground: #4D5156`, `--input: #5C6066`, `--destructive: #9F1D1D`).
- **WCAG Contrast Verification (`antislop-human/contrast-check.py`):** **PASS (AA/AAA)** — `#141413`/`#F6F4EF` (`16.77:1`), `#4D5156`/`#F6F4EF` (`7.27:1`), `#4D5156`/`#FFFFFF` (`7.99:1`), `#1B365D`/`#F6F4EF` (`11.03:1`), `#FFFFFF`/`#1B365D` (`12.12:1`), `#FFFFFF`/`#122643` (`15.17:1`), `#FFFFFF`/`#152B4A` (`14.22:1`), `#FFFFFF`/`#0D1B30` (`17.26:1`), `#E6B15C`/`#141413` (`9.49:1`), `#E6B15C`/`#152B4A` (`7.32:1`), `#5C6066`/`#F6F4EF` (`5.75:1`), and `#9F1D1D`/`#F6F4EF` (`7.16:1`).
- **Live Browser Theme QA (`http://127.0.0.1:4173/`, `Archival Indigo Theme QA Auditor` on `1440×900` & `320×568`):** **PASS** — `0` console errors, `0` failed requests (`23` requests at `#programme`), `0` overflowing elements, verified above-the-fold Hero + Plate 00 + EventStrip fit (`894.16px <= 900px`), `#152B4A`/`#0D1B30` `#programme` band, and `320×568` mobile fold + `MobileActionBar` (`0px` radii).

## 26. Antislop UI Audit & Delivery Gate Pass (2026-12-09)

- **Fixes Applied (`src/sections/Hero.tsx`, `src/sections/Participation.tsx`, `tests/unit/typing-animation.test.ts`):**
  - Removed the infinite typewriter loop and blinking terminal cursor (`|`) from Hero `<h1>` (`R-19`), leaving static monumental copy (`"Their courage / lives in us."`).
  - Removed the decorative `border-l-4 border-l-primary` left stripe on Hero Plate 00 `<figcaption>` (`R-01`) and tightened Hero eyebrow tracking from `0.16em` to `0.1em` (`R-06`).
  - Replaced the sole remaining em dash (`—`) in `src/sections/Participation.tsx` (`"Demo preview active · synthetic validation only"`, `R-02`).
- **Alpha-Blended WCAG Contrast Audit (`antislop-human/contrast-check.py`):** **PASS (AAA)** — Footer `#FFFFFF`/`.75` on `#141413` (`10.57:1`), Footer `/0.80` (`11.95:1`), Programme `/0.80` on `#152B4A` (`9.63:1`), Programme `/0.80` on `#0D1B30` (`11.30:1`), Memorial tribute tile `/0.85` on `#1B365D` (`9.24:1`), Hero body `/0.85` on `#F6F4EF` (`11.02:1`).
- **Full Suite (`pnpm verify`):** **PASS** — `tsc --noEmit` (`lint`, `typecheck`), `pnpm content:verify` (`35` hashes, `11` programme entries, `23` portraits, `4` plates, `0 rounded-*`, `0` unapproved contacts), `pnpm test` (`41/41`, `7` suites), `pnpm build` (`656` modules, `94,895` chars prerendered, `26` pruned files), and `pnpm test:e2e` (`4/4`, `2` suites).
- **Live Interactive Delivery Gate QA (`http://127.0.0.1:4173/`, `Antislop Delivery Gate Browser Auditor` on `1440×900` & `320×568`):** **PASS** — static `"Their courage lives in us."` verified across `2+` seconds with zero cursor/typing jump, `5/5` nav links, Plate 1 dialog + `Escape`, `23` Ima expansion, `4/4` competition category switches, release-gate accordion, `#visit` live routing + clipboard status, `50` requests (`0` failed), `0` console errors, `0` overflowing elements, and `320×568` mobile drawer open/`Escape`.

## 27. Interactive PageFlip Programme Booklet Redesign (2026-12-09)

- **Zero-Radius `PageFlip` & `#programme` Redesign (`src/components/ui/page-flip.tsx`, `src/sections/Programme.tsx`, `tests/unit/page-flip.test.ts`):**
  - Implemented strict `0px` `PageFlip` tactile corner-peel booklet (`6` spreads/pages: Sovereign Indigo Cover, Foreword, Phase 01 Ceremony, Phase 02 Sports with dual `11:00 AM` Women's Mini Marathon slot, Phase 03 Closing + Wari refreshments note, Back Cover) paired alongside the complete `11`-item chronological index (`[data-programme-id]`) and `Print programme (IST)` support (`print-hidden` on booklet).
  - Enforced `0px` corners (zero `rounded-*`, straight-line `NavButton` SVG arrows `>=44px`), SSR safety (`useEffect` + `ResizeObserver` guard), reduced-motion fallback, and WCAG AA/AAA contrast (`6.24:1`–`14.52:1`) on both `#1B365D` covers and `#F6F4EF`/`#E8E4DA` paper leaves.
- **Full Suite (`pnpm verify`):** **PASS** — `tsc --noEmit` (`lint`, `typecheck`), `pnpm content:verify` (`35` hashes, `11` programme entries, `23` portraits, `4` plates, `0 rounded-*`, `0` unapproved contacts), `pnpm test` (`43/43`, `8` suites), `pnpm build` (`657` modules, `170.88 kB` gzip JS < `180 kB`, `11.25 kB` gzip CSS, `101,238` chars prerendered into `dist/index.html`, `26` pruned files), and `pnpm test:e2e` (`4/4`, `2` suites).
- **Live Browser QA (`http://127.0.0.1:4173/#programme`, `PageFlip Programme Browser QA Auditor` on `1440×900` & `320×568`):** **PASS** — verified Desktop two-page spreads (`Page 1 of 6` -> `Next page` -> `Pages 2–3 of 6` -> `02–03 · Sports & Closing` -> `Pages 4–5 of 6` -> `Open page` -> `Pages 2–3 of 6`), all `11` `[data-programme-id]` rows present, Mobile single-page turns (`320×568` `245×327`px sheets), `0` console errors, `0` failed requests (`48` total), `0` non-`0px` rounded controls (`72` elements checked), and `0` horizontal overflow (`1425px` desktop, `305px` mobile).


## 28. `#imas` Continuous Looped Carousel Enhancement (2026-12-09)

- **Zero-Radius shadcn/Embla Carousel & `Memorial.tsx` Audit Fixes (`src/components/ui/carousel.tsx`, `src/sections/Memorial.tsx`, `tests/unit/memorial-carousel.test.ts`):**
  - Audited pasted `Carousel` pattern (`picsum.photos`, `aspect-square`, `basis-1/3`, `rounded-full` hidden mobile nav buttons): replaced placeholder external images with all `23` local `PORTRAIT_RECORDS` + `"Known and unknown"` tribute tile (`24` slides), preserved `390:530` vertical portrait framing (`object-top`), enforced `0px` square `min-h-[44px] min-w-[44px]` navigation controls visible across all viewports, added WCAG 2.2.2 `Pause loop` / `Resume loop` (`aria-pressed`), hover/focus/drag pause + `prefers-reduced-motion` default pause via `embla-carousel-react` + `embla-carousel-auto-scroll`, and preserved the toggleable `"View all 23 in full grid"` view + `ArchivalLens` lightbox (`Previous`/`Next`/`Escape`/original scan toggle).
- **Full Suite (`pnpm verify`):** **PASS** — `tsc --noEmit` (`lint`, `typecheck`), `pnpm content:verify` (`35` hashes, `11` programme entries, `23` portraits, `4` plates, `0 rounded-*`, `0` unapproved contacts), `pnpm test` (`45/45`, `9` suites), `pnpm build` (`662` modules, `591.96 kB` / `180.61 kB` gzip JS, `11.37 kB` gzip CSS, `123,765` chars prerendered into `dist/index.html`, `26` pruned files), and `pnpm test:e2e` (`4/4`, `2` suites).
- **Live Browser QA (`http://127.0.0.1:4173/#imas`, `Memorial Carousel Browser QA Auditor` on `1440×900` & `320×568`):** **PASS** — verified `24` looped slides (`390:530` ratio `0.7359`), active auto-scroll (`-83.22px` over `1.5s`), `"Pause loop"` freeze (`0.00px` over `800ms`) & `"Resume loop"`, `44×44` square `0px` Prev/Next stepping, `ArchivalLens` dialog (`Sara Bibi` + `Escape`), `"View all 23 in full grid"` toggle, and `320×568` single-row mobile controls (`0` console errors, `0/50` failed requests, `0` horizontal overflow).
