# CTO DIRECTIVE — NUPI LAN 2026

**Document ID:** NL-CTO-001 · **Revision:** 1.0 · **Issued:** 7 December 2026  
**Owner:** DMCC Team · **Organiser:** Ningols United Progressive Initiative (NUPI Delhi)  
**Powered by:** DMCC & MSAD · **Design and engineering proposal:** DMCC Team  
**Event:** Saturday, 12 December 2026, 10:00 AM IST start; last scheduled item begins at 3:00 PM  
**Environment:** Google AI Studio Build Mode · **Status:** implementation directive, not a deployed application

## 0. Authority and operating constraints

Build a production-quality, mobile-first, public event and digital heritage website. The event is a small unpaid civil-society initiative; no payments, commercial activity, subscription or paid infrastructure are authorised. Use the supplied assets and approved content, not invented historical material. Do not add features solely to demonstrate a framework. Deliver in small verified increments; no deployment or data-collection launch until the committee approves the gates below. Treat this file as authoritative over the reference mockup where they conflict. Record decisions in `docs/DECISIONS.md`; report unresolved issues explicitly. Do not claim a build, test or integration passed without running it and recording evidence.

### Non-negotiables

- No curved design geometry: zero radius for every UI surface, button, input, select, menu, alert, dialog, image frame, focus outline, badge, timeline marker and scrollbar styling; no rounded/pill buttons, circles, waves, curved separators, organic masks, ornaments, decorative arcs, rounded icon containers or blob backgrounds. Use only horizontal, vertical or diagonal straight edges. Choose rectangular line icons or author angular SVG icons with butt caps and miter joins. Typography, authentic logos and shapes inside the original artwork are exempt; never distort them to satisfy this rule. Accessibility and native browser/OS controls take precedence over cosmetic requirements.
- No fabricated portraits, names, venue coordinates, programme times, contact details, rules, prizes, registration links or event facts. No generative face restoration. Never label all 23 women as martyrs or people killed in the uprising: source photographs document participants/recognition, not cause of death. Use “Remembering our Imas” and honour the named and unnamed women of the movement. No portrait for O. Mukhi Devi; omit as instructed.
- No Supabase, Firebase, payment gateway, public account creation, authentication for participants, paid CMS, Gemini runtime calls, paid maps SDK, WhatsApp Business API or analytics trackers in MVP. No subscriptions or billing activation. Do not leak participant records or secrets.
- Use the original supplied **Women of Resolve: Manipuri Harvest Mural** as the visual hero. It is a commemorative illustration, not an archival photograph. The supplied UI mockup is inspiration, not a pixel-perfect image to render as a website. Implement real HTML, semantic components and responsive layouts.
- Use the explicit launch gates for eligibility, data processing, map and registration; do not silently fabricate values to make a preview appear complete.

## 1. Product scope and user journeys

**Primary goals:** understand Nupi Lan; honour the Imas; find event logistics within seconds; register attendance or a competition; share event/programme/directions; enable committee administration using Google Workspace.

**Visitors:** WhatsApp arrivals, older community members, young adults, sports participants, families, organizers. No login or installation. Keep the two primary paths immediate: programme and registration; directions accessible in one tap from hero/event strip and mobile action bar.

**P0:** responsive landing page, history, memorial gallery, actual programme, competition eligibility, attendance and sports registration, venue directions, approved contact links, attribution, privacy, basic accessibility/SEO, private Sheet storage, Docs content sync, reliable fallback.
**P1:** downloadable programme, .ics calendar entry, WhatsApp share, expandable archive viewer, post-event mode, optional volunteer registration if approved.
**Out of scope:** accounts, push notifications, real-time scoring, leaderboards, payments, automated messaging, complex admin portal, multilingual content unless translations are provided, live tracking, AI chatbot, seat inventory. No strict capacity or real-time transactional promises using Sheets.

## 2. Content baseline and publication gates

### Approved source hierarchy

1. Supplied printed programme (`assets/reference/programme.webp`) governs timings and categories.
2. Supplied event poster and earlier committee corrections govern identity, proposed venue and credits.
3. Original archive photographs and their captions (`assets/archive/`) govern gallery; `assets/portraits.json` maps file to caption text with two user-requested corrections. Committee verification and reproduction permission required before public release.
4. Supplied mural and website mockup govern visual concept only. The mockup is not historical evidence or a source of schedule/rules.
5. External history sources in §17; write neutral, paraphrased content; distinguish the 1904 and 1939 events.

### Fixed event configuration

| Field | Value |
|---|---|
| Title | 4th Delhi Nupi Lan Observation |
| Tagline | Their courage lives in us. |
| Anniversary | 87 years since the Second Nupi Lan (1939–2026) |
| Date | 2026-12-12, Saturday |
| Time zone | Asia/Kolkata |
| Venue | Polo Ground, Delhi University, GTB Nagar, Delhi, India — confirm exact entrance and pin |
| Organised by | Ningols United Progressive Initiative (NUPI Delhi) |
| Powered by | DMCC & MSAD |
| Credit | Designed by DMCC Team |
| Acknowledgment | Refreshments partly sponsored by Wari (confirm before publishing) |
| Contact | Printed flyer lists 8586960869, 8700607675, 9711619497; verify transcription, ownership and consent before enabling public tel/WhatsApp links. Do not assume WhatsApp is available on all numbers. |

### Programme (IST) — do not change order or timings

| Time | Programme | ID |
|---|---|---|
| 10:00 AM | Arrival of Guests | arrival |
| 10:15 AM | Welcome & Keynote Address | welcome |
| 10:20 AM | Opening Song | song |
| 10:30 AM | Floral Tribute | tribute |
| 11:00 AM | Mini Marathon for Women (18 yrs – below 40 yrs) | women-marathon-18-u40 |
| 11:00 AM | Mini Marathon for Women (above 40 yrs) | women-marathon-over40 |
| 12:15 PM | Male Mini-Marathon (Open) | men-marathon-open |
| 12:45 PM | Tug of War for Women | women-tug-of-war |
| 01:15 PM | Speech by Special Guests | guest-speech |
| 02:00 PM | Prize Distribution | prizes |
| 03:00 PM | Vote of Thanks | thanks |

Both women's races share the 11:00 AM slot; do not fabricate sequential times. Label 3 PM as start of vote of thanks, not guaranteed event finish. Display IST explicitly. An on-day indicator is based on scheduled time only and must say “Scheduled now / Next on the programme”, never imply real-time progress without staff verification.

**Eligibility blocker:** first women's category means 18 ≤ age < 40, not under 18. “Above 40” strictly means >40; exactly 40 is unassigned. Preserve printed text and obtain a committee decision. Keep affected category registration gated until written approval, or route unresolved applicants to organizer enquiry without silently accepting/rejecting age 40. Confirm age calculation date (propose event date), men’s minimum age, whether minors are permitted, tug-of-war team size and roster policy, deadline and any capacity limits. Do not collect minor details online by default; if minors are approved, implement guardian consent and applicable data-protection requirements before enabling. Do not publish old poster cash prizes without confirmation. General attendance is distinct from sports registration and optional for visitors unless the committee mandates it.

### Public copy — ready for committee review

- Hero eyebrow: “4th Delhi Nupi Lan Observation”; H1: “Their courage lives in us.”; body: “Honouring the women of Manipur whose collective courage continues to inspire generations.”; actions: “Register” and “View programme”; a visible directions link.
- History: “Two movements. One enduring legacy.” Nupi Lan, meaning Women's War in Meiteilon, commemorates two women-led movements in Manipur during British colonial rule. In 1904, women opposed the reimposition of forced labour. On 12 December 1939, women mobilised against rice exports and worsening food scarcity. The movements remain an enduring example of women's leadership and collective action. Include source links beneath text; avoid sensational, partisan or ethnically inflammatory language.
- Gallery: “The women who stood.” / “Remembering the Imas whose courage shaped our history, and all those whose names remain unrecorded.” Show 23 available records, not an exhaustive roll of participants. Display attribution “Archival photographs: E-Pao, Nupi Lan gallery (2016); captions as supplied, with committee-requested corrections.” Mark the hero “Commemorative illustration”.
- Programme: “A day of remembrance.” / “Ceremony, community sports and recognition.”
- Participation: “Be part of the legacy.” / “Join the gathering or register for a sporting event.”
- Venue: “Join us in Delhi.” / address and confirmed directions. Until approved show “Venue details to be confirmed” and don't simulate a pin.
- Footer: “Remember. Honour. Continue.” + official logos, full credits, approved contact, privacy, archive sources.
- Confirmation: “Your registration has been received.” only after durable acknowledgement. Explain that registration is not an eligibility or capacity guarantee; no promised SMS/WhatsApp confirmation.

## 3. Design system — enforce Nordic Lagom / Swiss editorial

**Direction:** museum-quality editorial website, not SaaS dashboard, card-heavy template or poster squeezed into a viewport. Quiet ivory canvas; one dominant expressive serif title; restrained wine actions; archival material; clean geometric alignment. The illustration carries emotion. No background grain applied across the whole site; texture is permitted only in supplied artwork. No decorative flowers, lotus, waves, gradients, glassmorphism or strong shadows. Prefer dividers and open whitespace over enclosed cards.

### Tokens (implement as CSS variables and Tailwind v4 theme)

| Token | Value / usage |
|---|---|
| `--paper` | #F6F3ED primary canvas |
| `--wine` | #6B2330 primary actions, display |
| `--ink` | #252522 body |
| `--muted` | #61574F secondary text |
| `--stone` | #C8BDB1 decorative dividers; not sole form boundary |
| `--control-border` | #82766B accessible input border; verify contrast |
| `--white` | #FFFDF8 surface |
| `--error` | #A32832 with text explanation |
| `--focus` | #6B2330 2px outline, offset 3px; alternate high contrast on dark |
| `--radius` | 0px all levels |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 120, 144 px |

Color is not sole status cue. Validate WCAG AA contrast (normal text 4.5:1, large 3:1; essential controls/focus 3:1 against adjacent surfaces). Use text labels, not colour-only indicators. Override shadcn default radii for all state classes, including `rounded-*`, popover, sheet, accordion, select and toaster; avoid circular spinners (use text “Submitting…” or rectangular progress). CSS lint/visual tests must flag accidental rounding. Native logos, art, glyphs and OS controls are exempt. Use square checkboxes, rectangular selection controls; native radios are acceptable for accessibility if unavoidable, otherwise accessible square selection buttons. No clipped focus rings.

### Type system

Use only **Cormorant Garamond** 600/700 for expressive display and **Manrope** 400/500/600/700 for body and UI; self-host licensed WOFF2 after verifying availability and licences. If unavailable use Georgia / system sans fallbacks. Avoid faux italic/weight; reserve italic for a short emphasis. Render headings as text, not images. Body 16–18px, line-height 1.65; mobile never below 16px for form fields; captions 13–15px, line-height 1.45. Header: 14–16px. Hero: `clamp(3rem, 6.4vw, 7rem)` with 0.98–1.05 line-height; section H2 `clamp(2rem, 4vw, 4rem)`; H3 20–28px. No all-uppercase body copy; labels short with subtle tracking. Limit prose to 62–70 characters per line.

### Responsive layout

| Viewport | Columns | Outer gutters | Section gap | Gallery |
|---|---|---|---|---|
| 320–639 px | 4 | 20px (16 at 320) | 64px | 2 columns; 1 if captions can't wrap |
| 640–1023 px | 8 | 32px | 80px | 3 columns |
| ≥1024 px | 12 | 48–80px fluid | 104–128px | 5–6 columns, even portraits |

Max content width 1440px; text blocks narrower. Use CSS Grid/Flex, intrinsic sizing (`minmax(0,1fr)`), no absolute positioning for primary text, no fixed card heights that clip names. Use 24–32px desktop grid gaps, 16–20px mobile. Buttons ≥48px high; tap targets ≥44×44px. Use normal scrolling, no mandatory scroll snap. Mobile persistent rectangular two-action bar at bottom: Register / Directions; respect safe-area and pad content; never cover form, keyboard, dialog, footer or focus. Desktop sticky header only if it doesn't obscure anchors; `scroll-margin-top`. Mobile menu accessible keyboard/focus, close on navigation; menu is square-corner panel. No horizontal page overflow at 320px or 200% zoom.

## 4. Page architecture and detailed UI

### Desktop wireframe (real layout, not image)

```text
+----------------------------------------------------------------+
| NUPI LAN       History  The Imas  Programme  Participate  Visit |
|                                                [ Register ]    |
+----------------------------------------------------------------+
| 4th Delhi Nupi Lan Observation |                               |
| Their courage                  | ORIGINAL MURAL (right visual)|
| lives in us.                   |                               |
| Short copy                     |                               |
| [ Register ] [ Programme ]    |                               |
+----------------------------------------------------------------+
| 12 Dec 2026 | 10 AM IST | Polo Ground, Delhi | [Directions]     |
+----------------------------------------------------------------+
| Two movements. One enduring legacy.                             |
| 1904 First Nupi Lan          | 1939 Second Nupi Lan             |
+----------------------------------------------------------------+
| The women who stood.                  [View the archive]       |
| Original portrait gallery; caption below each image             |
+----------------------------------------------------------------+
| A day of remembrance.                                          |
| Ceremony | Sports | Recognition (responsive time/item rows)   |
+----------------------------------------------------------------+
| Be part of the legacy.   [Attend] [Competition]                 |
| Four sports rows + clear form                                  |
+----------------------------------------------------------------+
| Join us in Delhi.          Venue / Directions / Contacts       |
+----------------------------------------------------------------+
| NUPI Delhi | Powered by DMCC & MSAD | Designed by DMCC Team     |
+----------------------------------------------------------------+
```

Mobile order: compact header, event eyebrow, hero title, short copy, date/venue, primary CTAs, mural fully visible (right-oriented subject crop only with manual check), history, memorial, programme, registration, venue, credits. The supplied mural has negative space on the left. Desktop can position text over the blank portion only if contrast and width remain safe; otherwise use separate image/text grid. At mobile use an art-directed picture or show full illustration in its own rectangle; do not place text over faces or rice baskets. No full-screen sticky parallax, false map thumbnail or generated logo.

### Component requirements

- `Header`: text brand, section anchors, register action, mobile drawer, skip link. Use official organization logos in footer/attribution; never invent Nupi Lan logo. `Hero`: H1, illustration caption, actions. `EventStrip`: date, time, venue and directions. `History`: two entries and inline sources. `Memorial`: progressively reveal all 23 with actual file mapping; optional “View all” expansion (default first 6–8; all keyboard accessible); image viewer with genuine full caption, Escape and focus return. Avoid carousel and unequal ranking. `Programme`: three groups, actual times, group both 11 AM entries visually; registration anchors for sports, .ics overall event only if end time confirmed or omit end per calendar format. `Participation`: distinct “Attend” and “Competition” modes; inline conditional fields, accessible validation, no duplicated forms. `Venue`: address, confirmed external Google Maps directions, contact and optionally downloadable official programme. `Footer`: NUPI organizer, DMCC/MSAD equal partner weight, sponsor text only if approved, DMCC design credit, sources, privacy, contact. No invented social handles.
- Registration state: idle, editing, validation errors, submitting, received, already received, unavailable, uncertain submission outcome. Preserve draft in memory during retry only; no PII in localStorage, URLs, analytics or logs. Disable duplicate click while in-flight. Accessible inline summary and focus first invalid field. No success animation hiding reference number. If backend unavailable show approved fallback form or contact; no false success.
- Event lifecycle: `upcoming`, `event-day`, `past` computed in IST from configured event date; registration additionally governed by server-side manual `REGISTRATION_OPEN` and deadline; after event disable submission and replace CTA with archive messaging. No countdown required; avoid distracting ticking interface.

## 5. Technology stack and dependency governance

| Layer | Required / decision |
|---|---|
| Frontend | Vite + React + strict TypeScript; pnpm lockfile; Node LTS compatible with Vite (use Node 22+ supported patch, verify engines) |
| CSS | Tailwind CSS v4 via official Vite plugin + authored CSS tokens |
| UI | shadcn/ui only selected accessible primitives (button, input, label, select, dialog, accordion); rest semantic HTML; no wholesale template |
| Forms | React Hook Form + Zod; shared validation on server; browser validation not authority |
| Motion | CSS first; Motion for subtle UI transitions; GSAP ScrollTrigger optional and lazy loaded only if measurable benefit |
| Data | Static typed event config + approved snapshot from Docs; Google Sheets REST append for records |
| Server | Node handler in AI Studio preview, deployment adapter for chosen host; shared handler logic, no long-lived Express server assumed on Vercel |
| Auth | Server-to-server Google service account with file-specific sharing; no visitor OAuth |
| Testing | Vitest, Testing Library, Playwright, axe-core; ESLint + TypeScript; optional Lighthouse CLI |
| Assets | Local optimized WebP/AVIF + original private/archive references; licensed fonts, SVG straight-line symbols |
| Hosting | Vercel Hobby only if eligibility confirmed; otherwise Cloudflare Workers Free with static assets and Worker handler, or static site + approved Google Form fallback |
| Version control | GitHub private repo owned/controlled by committee/developer as agreed; no private participant data or secrets in source control |

Use current stable compatible package versions from official docs; lock exact versions. Do not select beta versions automatically or import unneeded UI/animation libraries. Use npm packages only as needed; no runtime Google AI SDK. AI Studio may propose automatic Firebase, Gemini or cloud deployment: explicitly decline. Built-in Workspace integration supports OAuth, but it may require visitor login or deployment-specific credentials. Do not use it for anonymous public registration unless a tested server-owned authorization path works; use explicit service account adapter instead. AI Studio code export does not transfer production secrets. Preview and deployment are different runtime adapters; do not assume a preview URL is a production endpoint.

## 6. Architecture and project structure

```text
Visitor ── HTTPS ── Static Vite site (CDN)
                     ├── approved content snapshot + local assets
                     ├── Google Maps URL / approved WhatsApp links
                     └── POST /api/register (same origin)
                              │ validation, abuse check, idempotency checks
                              │ server-only Google OAuth token
                              └── private Google Sheet (append RAW)
Committee ── Google Docs (approved copy) ── manual sync script ── validate ── Git review ── build
Committee ── private Google Sheet ── operational views / check-in / export
Committee ── Google Drive ── approved source documents ── public link or local published copy
```

Google Docs is editorial content, not the database. Google Sheets stores registrations, not long narrative content. Google Drive is document/asset custody, not a public image CDN. Keep private source folder separate from approved public files. No website write to Docs. No live Docs fetch on every visitor request; sync on approved edits, persist snapshot, redeploy, retain last known good data. Never expose document identifiers unnecessarily or publish unpublished content. A repository is the versioned source of website code; Google Docs is source of approved editorial text, with a validated snapshot in repo. Canonical typed event configuration is the authority for dates, eligibility, schedule and URLs, not free-form Docs text. Prevent cross-source contradictions.

```text
nupi-lan/
├── AGENTS.md
├── docs/{CTO_DIRECTIVE,DECISIONS,RUNBOOK,TEST_EVIDENCE}.md
├── skills/                              # local agent instruction files
├── public/{images,fonts,downloads}/
├── src/
│   ├── app/App.tsx
│   ├── components/{ui,layout,forms,archive}/
│   ├── sections/{Hero,History,Memorial,Programme,Participation,Venue,Footer}.tsx
│   ├── config/event.ts                   # shared typed schedule, eligibility & public settings
│   ├── content/{approved.json,portraits.json,schema.ts}
│   ├── lib/{time,links,validation,registration-client}.ts
│   ├── styles/{tokens,global}.css
│   └── main.tsx
├── server/
│   ├── registration/{handler,schema,sheets,abuse,idempotency}.ts
│   ├── google/{auth,client}.ts
│   └── preview.ts                        # AI Studio Node adapter
├── api/register.ts                       # Vercel adapter (if chosen)
├── worker/index.ts                       # only if Workers chosen; Web Crypto/fetch compatible
├── scripts/{sync-docs,optimize-assets,verify-content}.ts
├── tests/{unit,integration,e2e}/
├── .env.example
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts
└── vercel.json OR wrangler.jsonc           # chosen host only
```

No arbitrary over-engineered abstractions; implement a shared `register(request, deps)` boundary and `RegistrationStore` so tests can use in-memory fake and future backend migration is possible. The fake is only allowed in explicit local/test mode with visible “Demo — no data is sent” notice; production fails closed if configuration is absent. Use Node's secure random UUID or `crypto.randomUUID`, standardized HTTP Request/Response and fetch where practical. If Cloudflare chosen, use Web Crypto or tested compatible library for RS256 service account authentication; do not blindly deploy Node-only packages to Worker runtime. Test adapter with real runtime. Vite proxy `/api` to preview server for local dev, same-origin route on host. Static public content should be prerendered to HTML for SEO and share crawlers (small Vite build script using ReactDOMServer or tested static rendering plugin); hydrate consistently if using SSR markup. No separate SSR server needed.

## 7. Google Workspace integration specification

### A. Ownership and setup (human actions)

1. Committee creates its own Google Drive folder and private registration spreadsheet. Keep at least two authorized admins; restrict link sharing; use a dedicated file for registrations and another Docs content document. Committee owner must approve retention and access before launch.
2. Create committee-controlled Google Cloud project with Sheets API and Docs API enabled. Drive API only if the sync actually needs file metadata/export; no unnecessary scopes. These standard Workspace APIs are available without additional API charges subject to quota. Do not attach paid billing or choose scaled-tier features. If service account keys are prohibited by organization policy, stop and use approved OAuth server alternative or Google Forms; never bypass policy.
3. Create separate service accounts/credentials for registration writer (share only the private spreadsheet as Editor) and content reader (share only approved Doc as Viewer). If impractical, use one dedicated narrowly shared account only after review; no domain-wide delegation. API scopes are file-wide, not tab-wide; use only needed scopes, and restrict file sharing. Prefer keyless federation if host/team supports it without extra complexity; otherwise store keys only as server secrets; rotate and remove after event. Never share participant data with AI Studio, public links or prompts.
4. Use Google AI Studio Settings → Secrets for preview credentials; set equivalent secrets on selected host for production. Use separate test spreadsheet and test service credentials. Never paste keys in prompts or commit JSON key files. `.env.local` excluded from git. Test direct file share access and API enablement with synthetic records.
5. Create spreadsheet headers exactly as §8; freeze/protect header/formula cells; set timezone Asia/Kolkata; share only authorized users. Verify `RAW` writes, sheet ID, tabs, row receipt, and public-site origin; do not open sharing to “Anyone with link”. Protect source assets and user data separately.

### B. Sheets write flow

`POST /api/register` validates input, eligibility, event gate, origin (not sole security measure), payload size, anti-abuse, idempotency key; obtains OAuth access token from server-only service account; calls `spreadsheets.values.append` on `Registrations!A:U`, `valueInputOption=RAW`, `insertDataOption=INSERT_ROWS`, `majorDimension=ROWS`. Scope `https://www.googleapis.com/auth/spreadsheets`. Cache access token in memory only until shortly before expiry. Use bounded timeout and handle `429`, `403`, `5xx` and ambiguous writes. Do not use a browser API key or public Sheet. Do not automatically repeat ambiguous append; check by submission UUID and let user retry with same token when appropriate. Use a best-effort lookup before append for same UUID and optional same normalized phone+event+activity duplicate detection subject to committee rule; concurrent Sheets requests can still race. No in-memory mutex presented as cross-instance lock. Reconciliation: committee filters duplicate UUIDs; if strict exactly-once/capacity is essential, use committee-approved Apps Script with `LockService` serializing all writes, or a transactional store in a later approved change. No duplicate writes to multiple tabs; append once to canonical register, derive views.

### C. Docs content synchronization

Use `documents.get` server-side or from a local operator script with `https://www.googleapis.com/auth/documents.readonly`. Define an approved one-document format (see `GOOGLE_DOCS_TEMPLATE.md`): headings keyed by section ID, plain paragraphs, one approved source URL per line. Parse only expected sections; strip unsupported formatting; reject unknown keys, missing fields, script/HTML, unapproved external URLs and text length violations. Use Google Docs named tab or explicitly documented single-tab format, test actual parsing. Sync via `pnpm content:sync` locally or controlled CI after approval; write validated `approved.json` atomically and output content diff for reviewer; `pnpm build` uses snapshot. Do not overwrite on timeout, malformed content or unauthorized access. No arbitrary remote HTML insertion, no `dangerouslySetInnerHTML`. Keep source URL/revision and last synced timestamp internal; publish approved historical references only. No scheduled sync required for one-day event.

### D. Drive / public downloads

Organizer stores PDFs, rules, official documents and media in Drive. Publish only individually approved files (public read links tested in incognito or local optimized copies). No folder-wide sharing or service account private file proxy. Public site never links a participant sheet. Treat URL inputs as untrusted; allow HTTPS and expected domains, no `javascript:` or open redirect. Maps: use an approved URL or construct `https://www.google.com/maps/dir/?api=1&destination=...` after exact pin/place ID approval; no Maps paid API. WhatsApp: user-initiated `https://wa.me/<countrycode+number>?text=<encoded>` only after verification; sharing `https://wa.me/?text=...`; Web Share API with copy link fallback. No PII in share text.

## 8. Registration schema and contracts

### Canonical spreadsheet tab

`Registrations` columns A:U (one row per registration, not one row per family member):

| Col | Field | Type / rule |
|---|---|---|
| A | registration_id | server-generated UUID |
| B | submission_id | UUID v4 client request token, stable across retry |
| C | created_at_utc | ISO timestamp, server-generated |
| D | event_id | `delhi-nupi-lan-2026` |
| E | mode | `attendance` or `competition` |
| F | full_name | trimmed Unicode, 2–100 chars; preserve initials/spacing |
| G | phone_e164 | normalized Indian +91 mobile or valid international as approved; string |
| H | guest_count | integer 1–20 proposed, committee confirm; attendance only |
| I | competition_id | allowlisted four activity IDs; competition only |
| J | age_on_event_day | integer if eligibility requires it; no DOB by default |
| K | eligibility_state | `not_required`, `eligible_declared`, `pending_review` (pending only if approved) |
| L | team_name | optional/required per approved team rules |
| M | team_count | integer per approved team size; captain-only initially |
| N | consent_version | server-set published policy version |
| O | consent_given | boolean true |
| P | source | `web` or `approved_fallback` |
| Q | status | `received` / `review` / `cancelled` |
| R | checked_in_at_utc | staff only, blank on intake |
| S | checked_in_by | staff only, blank on intake |
| T | notes_internal | staff only, blank on intake; avoid sensitive notes |
| U | updated_at_utc | staff-managed; initially same as created_at |

No Aadhaar, address, DOB, health info, photos or other sensitive information. Age only for age-gated event. Captain name/contact and team count sufficient unless committee requires roster; do not collect other members' contact data without notice. Do not ask for gender across general attendance; use selected competition and eligibility declaration. No marketing consent bundled with participation. Server ignores/rejects client-supplied ID, status, timestamps or internal columns. `RAW` prevents Sheets interpreting formula-like values as formulas; reject control characters and sanitize formula-leading `= + - @` on CSV exports (phone `+91...` preserved as text in Sheets; safe spreadsheet export handling), never evaluate user-supplied text. Do not log input body or identifiers tied to phone/name.

Derived tabs `Attendees`, `Participants`, `Teams`, `Dashboard` use FILTER/QUERY/pivots on canonical data. Dashboard counts confirmed records, registrations by activity and guest totals separately; distinguish expected vs checked-in. `Check-in` is an authorized staff filter/view; staff updates the canonical row, no public API. `Volunteers` separate private staff-managed tab if approved. Protect formula ranges; export CSV only to authorized users. Schedule a final secure export after event and remove access/key when no longer required.

### POST contract (proposed)

```json
{
  "submissionId": "UUID-v4",
  "mode": "competition",
  "fullName": "Example Participant",
  "phone": "+919000000000",
  "competitionId": "women-marathon-18-u40",
  "ageOnEventDay": 29,
  "eligibilityConfirmed": true,
  "consent": true,
  "website": ""
}
```

The `website` honeypot must be hidden from keyboard and assistive tech; if populated reject generically. This JSON is an example, not real data. Attendance requires guestCount instead of competition fields. Tug of war captain fields depend on rules. Zod discriminated union with `.strict()`, bounded strings/integers, normalized phone using tested library or restricted regex if Indian-only, allow Unicode names. Validate registration open flag and deadline, selected category status, eligibility using same server config, consent, body size ≤ 8 KiB; reject mismatched fields. Consent text: “I agree that NUPI Delhi may use the information I provide to coordinate this event and contact me about my registration. See the privacy notice.” Final wording approved by committee. Age checks based on self declaration, not verified identity.

`201 {status:"received", registrationId:"..."}` after append confirms row; `200 {status:"already_received",registrationId:"..."}` for same submission ID and matching authorized request context (do not return other person's data; unpredictable UUID, check equivalent input); `400` invalid JSON; `422` invalid fields/eligibility; `403` closed/abuse; `413` too large; `429` rate limit + Retry-After; `503` unavailable; `202 {status:"unconfirmed",submissionId:"..."}` when write outcome unknown (not acceptance). API JSON errors stable code + safe message + optional field errors, no stack trace, upstream response or PII. Keep same UUID on uncertain retry; if a prior record is found confirm; if mismatch return conflict. Do not claim atomic idempotency or strict global uniqueness with Sheets. `Cache-Control: no-store` on all registration responses.

### Abuse and privacy controls

HTTPS, same-origin request handling, JSON content type, origin check as supplemental control, server validation, request limits, honeypot, optional free Turnstile with server-side verify or host-supported rate limiter (verify free quota and availability); if no meaningful distributed abuse guard exists, use approved Google Forms as interim fallback or require organizer review before enabling. No spoofable X-Forwarded-For trust; use platform-provided trusted metadata only. Keep logs redacted, limit retention, no PII analytics. CSP with strict source allowlist (test fonts/assets/optional captcha), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, frame-ancestors none (production, allow only required preview environment). No secrets in `VITE_*` (public build variables). No CORS wildcard. No user HTML. Verify current Indian data protection requirements with committee; no legal compliance claim. Proposed deletion/anonymization within 30 days after event unless required for agreed follow-up/legal obligations; committee must approve exact retention, owner/contact and deletion request process. Do not turn on public collection without notice and approval.

## 9. Environmental variables / operational configuration

See `.env.example` in the handoff. Store server secrets in AI Studio Settings and chosen host, not source. Public site only needs approved URL and feature flags; server independently verifies gates. `REGISTRATION_OPEN=false` default. `REGISTRATION_MODE=disabled|native|google-form`; native production only with working server credentials; form fallback only with approved URL and separately agreed record reconciliation. Avoid switching silently between backends. `GOOGLE_SHEETS_ID` private; `GOOGLE_DOCS_ID` used only by sync operator. Never set a Gemini key as required dependency. Separate staging/prod Sheets and credentials. Never use true participant data in screenshots, tests or AI prompts.

## 10. Animation, performance and accessibility

Use CSS opacity/translate (straight movement) 150–250ms for buttons/menus and 250–500ms restrained entrance where beneficial. Motion `useReducedMotion`/`MotionConfig reducedMotion="user"`; GSAP optional `matchMedia`, cleanup on unmount, lazy import after initial render, no two engines animating same property. No scrolljacking, looping hero animation, text obscured until JavaScript, parallax on mobile, decorative curved movement paths. Content visible with JS/animation disabled; essential navigation works with standard anchors; form fallback if JS unavailable. Respect `prefers-reduced-motion`; test keyboard navigation, focus management, error announcements, logical heading order, landmark regions, form labels, alt text and contrast. Portrait alt describes archival photo/caption as provided, no invented biography; decorative image empty alt when adjacent text repeats content. Use real buttons and links, not click-only divs. Avoid auto-playing sound.

Image pipeline: preserve originals in handoff; generate optimized web variants, e.g. hero 640/960/1448 widths or native width; no unnecessary enlargement; high-quality WebP/AVIF; `picture`, `srcset`, `sizes`, explicit dimensions/aspect ratios. Hero eager + `fetchpriority=high`; other images lazy; gallery preview first 6–8, all originals available as approved. Prefer `object-fit:contain` for historic portraits if crop risks losing chin/head; never crop watermark attribution without separate source credit/permission. Conservative tonal correction only; original source 424×637 common, avoid claiming new facial detail. Keep logos aspect ratios, crop only blank margins/black bands, no redraw. Self-host fonts and preload only one needed WOFF2; font-display swap. No background video, no external hotlinks, no artificial map image. Budget targets: initial compressed JS ≤180KB (excluding lazy modules), CSS ≤45KB, initial mobile transfer ≤800KB, mobile hero ≤350KB, each thumbnail ideally ≤40KB; measure rather than claim. Lighthouse target ≥90 performance, ≥95 accessibility/SEO; no serious axe violations; LCP ≤2.5s, CLS ≤0.1, INP ≤200ms target (field metrics not available until measured). Test low bandwidth and budget Android devices; visual crispness must not come from oversized downloads.

## 11. SEO, sharing, public trust

Prerender semantic heading/text into initial HTML; set title `Nupi Lan 2026 — 4th Delhi Observation`, description, canonical after actual domain known, OG image from approved mural + typography (1200×630), alt, Twitter summary card, favicon text/approved brand mark. `Event` JSON-LD only with confirmed date/location/organizer; use startDate ISO with +05:30, omit endDate if not confirmed; no price/availability guesses. Use actual deployed URL, sitemap/robots; keep staging noindex, never expose private API indexing. Shareable anchor URLs `#programme`, `#imas`, `#register`, `#visit`; no personal info in URL. Add calendar file with IST timestamp and approved location; include end time only if agreed. Download approved PDF; no links to proposal documents labelled as official programme unless approved. Show last updated public content date if maintained. No third-party tracking by default.

## 12. AI Studio skills and operating workflow

The handoff includes `AGENTS.md`, `AI_STUDIO_BOOTSTRAP.md`, `skills/*/SKILL.md`, event JSON, asset manifest and Docs/Sheets templates. Skills are **local instruction playbooks**, not a claim that Build Mode automatically discovers a specific skill directory. Google documents Antigravity and skills in its managed-agent ecosystem; Build Mode supports custom instructions and project context, but availability/automatic loading varies. Explicitly instruct the agent to read each relevant skill, import via GitHub or upload as supported project files; if folder upload isn't supported, paste master directive and skills sequentially. Do not install unreviewed third-party skills or run arbitrary remote scripts. Use official package docs and built-in code tools. The coding agent must report files read before work.

Required skill set: `editorial-ui` (straight-line design, responsive fidelity); `heritage-content` (verified facts/asset mapping); `react-engineering` (typed architecture, minimal dependencies); `google-workspace` (server secrets, Sheets/Docs contract); `security-privacy` (abuse, consent, logs); `quality-release` (tests, performance, deployment gates); `motion-accessibility` (reduced motion and progressive enhancement). Use these as small reusable instructions per phase, not separate agents with unnecessary parallel changes. Keep code review independent from implementation where possible. No AI runtime features.

### Implementation phases (ordered)

0. Ingest assets, verify manifest, read requirements; identify ambiguity and output plan. No code until content/geometry constraints read. Preview with mock data only. Record package choices and host decision.
1. Scaffold Vite/React/TS, Tailwind v4, selected shadcn components, CSS tokens, typography, responsive layout and asset optimization. Build all semantic sections with static snapshot, exact programme and authentic images; placeholder registration disabled. Screenshot 1440 and 390 widths, review art and whitespace. No backend first.
2. Implement typed shared event config + Docs sync script + Google link helpers; generate snapshot with validated content; add exact schedule/IST tests and profile/portrait manifest tests. Add static prerender and meta. Preserve last-known-good snapshot on sync error.
3. Build custom registration UX, shared validation, disabled native mode and test fake. Implement server adapter, Google auth, RAW append, idempotency/reconciliation, abuse controls, structured errors, private Sheet template. Test against isolated test Sheet with synthetic data only; no public exposure. Committee approves eligibility/privacy then enable selected categories.
4. Add optional Motion and only if needed GSAP; verify reduced motion, no layout shift; no curves. Add approved directions, contacts, social share, downloadable programme and calendar; post-event state. Optimize assets, review mobile.
5. Run lint/typecheck/unit/integration/e2e/build, a11y and performance. Export to GitHub or ZIP, configure verified free host, separate test/prod secrets; deploy preview first only with approval, use synthetic submissions. Verify committed content, absence of secrets, screenshot evidence, actual Sheet append and failure cases. Production deployment only after committee sign-off. Record rollback and support instructions.

## 13. Release acceptance criteria (must demonstrate, not merely describe)

| ID | Acceptance test |
|---|---|
| UI-01 | 320, 390, 768, 1024, 1440, 1920 widths: no horizontal overflow or clipped text; 200% zoom; menu/fixed actions do not cover content |
| UI-02 | All authored UI surfaces and line icons straight-edged; computed border radius 0 for components (explicit exemptions); no ornament/pills; 2 font families |
| UI-03 | Real supplied mural visible; illustration label; all 23 archive entries match original filename/caption and corrections; no duplicate or invented portraits |
| UI-04 | Consistent spacing and readable name wraps; no text overlay on faces; footer hierarchy NUPI organizer, DMCC/MSAD partners; exact credit |
| CT-01 | All 11 programme records with exact times, two at 11:00; correct IST; 1904/1939 chronology; no stale Imphal venue |
| CT-02 | Age 18–39 rule test, age 40 blocked/pending until approved, >40 rule, under-18 disabled unless approved; men's and team gating |
| CT-03 | Unconfirmed links/timings/contacts not published; verified source credits, approvals recorded |
| REG-01 | Attendance submission and each enabled competition create one expected canonical row in test Sheet; confirm reference only after acknowledged append |
| REG-02 | Reject invalid age, phone, missing consent, wrong category, oversized JSON, honeypot and unknown keys; no user-controlled staff fields |
| REG-03 | Double click and repeated same submission ID tested; timeout-after-write reconciliation; concurrent race limitation documented; no false success |
| REG-04 | Closed mode and post-event return rejection; Google unavailable/429 show safe retry/fallback; no PII in errors/logs/storage |
| DATA-01 | Sheet inaccessible to anonymous visitors; scope/file shares verified; no credentials in git, client bundle or network response |
| DATA-02 | Docs sync accepts allowed sections, rejects bad/unknown content, retains snapshot on failure; committee can update without redesign |
| A11Y-01 | Keyboard only, screen reader labels/errors, focus restored, contrast AA, reduced motion; axe no serious/critical violations |
| PERF-01 | Image budgets, font loading, lazy gallery, LCP/CLS measured under mobile throttling; record results and exceptions |
| SEO-01 | Initial HTML contains title, programme, metadata; OG preview validated; event schema only confirmed info; staging noindex |
| OPS-01 | Free host eligibility approved, no billing enabled, live test with synthetic data, rollback instructions, close-registration switch, retention owner |

Scripts: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm content:verify`, `pnpm content:sync` (operator only). Add `pnpm verify` to run deterministic checks excluding live data writes. Build gate fails on type errors, test failures, missing source assets or production secrets leaked. Test JSON fixtures, screenshot comparisons, manual mobile check. CI never uses production Sheets. No claim of final compliance until measured and approved.

## 14. Hosting and zero-cost policy

Prefer Vercel Hobby if Vercel confirms this volunteer organizational use falls within plan rules (Hobby is described as personal/non-commercial; no automatic assumption because unpaid). Vite static dist + `/api/register` Node function; validate current plan constraints and repository ownership before deploying. Do not upgrade or attach billing. Fallback: Cloudflare Workers Free with static assets, route API only to Worker, use tested fetch/Web Crypto or compatible auth, free subdomain; confirm current free terms/quotas and fail closed on limits. If dynamic route not viable, static free host + approved Google Form linked to private Sheet is viable and visually less integrated; no fake custom submission. No default Cloud Run deployment; Google AI Studio deployment options may involve billing/limits. Keep map URLs, manual Docs sync and WhatsApp links free. APIs quotas apply, no paid quota increase. No cost guarantee outside provider terms/quotas. Avoid runtime AI calls entirely. No paid custom domain; optional existing donated domain only with owner permission.

## 15. Operational runbook and governance

- Committee owns content, registration policy, data, contact numbers and rights; DMCC team owns design/engineering support; MSAD/NUPI coordinate approvals; assign actual named roles before launch. One approved release branch; review diff and test evidence. No unapproved public release.
- Before event: exact venue Google Maps pin, committee contact numbers, eligibility/team sizes, registration deadline, optional guest count, privacy policy and retention, fallback form, confirmed sponsorship/prize details, archive permission. Test with synthetic registration; remove test row from production if specifically authorized (prefer separate Sheet). Review incognito and Android/iPhone.
- During event: organizers manage Sheet views/check-in; do not share public link. Manual close toggle and planned event-day messages via approved Docs snapshot/redeploy. If API quota/failure, stop accepting ambiguous submissions and show approved contact/fallback. Keep paper check-in backup. Staff reconcile duplicate UUIDs and offline submissions; no public disclosure.
- After event: disable registration, preserve public archive if permissions allow, publish approved results without sensitive contact data; export and remove unnecessary access; revoke service keys and remove from host, apply agreed retention/deletion; keep source assets privately; archive approved release. Rollback code to previous known good commit; do not roll back or overwrite registration data.

## 16. Pending decisions / blockers (not to be invented)

- Confirmation of exact age 40 boundary; age calculation date; men’s age/minor eligibility; women's tug-of-war team size and captain/roster policy; registration close date and capacity; guest count limits; prizes and rules; whether volunteer form needed.
- Exact Delhi venue entrance/Google Maps URL; approval of printed contacts and WhatsApp recipient; sponsor acknowledgment and event title/credits; archive permissions and caption verification. Dates and programme times from supplied source are baseline.
- Committee-controlled Google Docs/Sheet IDs, Google Cloud project/service account credentials, owner and sharing, privacy contact, retention and consent wording; production host plan eligibility and quotas. No credentials have been created or supplied by this handoff. All integration and deployment work remains to be executed and tested by the coding agent/developer.
- Do not make public form submission active until relevant gates are cleared. If deadlines require partial launch, deploy public informational website first with accurate programme and disabled registration or approved Google Form fallback.

## 17. Reference documentation (checked 7 Dec 2026)

- Google AI Studio Build Mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Google AI Studio custom instructions workflow: https://codelabs.developers.google.com/vibe-code-with-gemini-in-aistudio
- Google Workspace API enablement: https://developers.google.com/workspace/guides/enable-apis
- Server-to-server Google OAuth: https://developers.google.com/identity/protocols/oauth2/service-account
- Sheets append: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append
- Sheets scopes / quotas: https://developers.google.com/workspace/sheets/api/scopes ; https://developers.google.com/workspace/sheets/api/limits
- Docs read / scopes / quotas: https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/get ; https://developers.google.com/workspace/docs/api/auth ; https://developers.google.com/workspace/docs/api/limits
- Maps URLs: https://developers.google.com/maps/documentation/urls/get-started
- shadcn Vite: https://ui.shadcn.com/docs/installation/vite
- Motion accessibility: https://motion.dev/docs/react-accessibility
- GSAP responsive/reduced motion: https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/
- Vercel plans / fair use: https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/limits/fair-use-guidelines ; https://vercel.com/legal/terms
- Cloudflare Workers static assets: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ ; https://developers.cloudflare.com/workers/platform/pricing/
- Historical context: https://www.e-pao.net/epSubPageExtractor.asp?src=manipur.History_of_Manipur.Nupi_Lan.Nupi-lan_1939_2 ; https://www.imphaltimes.com/guest-column/nupi-lan/ ; https://e-pao.net/epSubPageExtractor.asp?src=manipur.History_of_Manipur.Nupi_Lan.Nupi_Lan_The_Great_Second_Women_Agitation_of_Manipur_1939-40_Part_3 . Use neutral paraphrase and confirm citations with committee. Archive photos supplied by user; E-Pao watermark retained on originals. Reproduction permissions unresolved.

**End of directive. Build only what serves the event, preserve the heritage, and ship only what can be verified.**
