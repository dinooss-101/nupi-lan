# Glossary — Nupi Lan 2026

Canonical domain vocabulary for the 4th Delhi Nupi Lan Observation website. Use these terms consistently across code, specs, tickets, and tests.

## Historical & Commemorative Domain

- **Nupi Lan**: Literally "Women's War" in Meiteilon. Refers to two distinct women-led movements in Manipur during British colonial rule (1904 and 1939).
- **First Nupi Lan (1904)**: The 1904 movement in which Manipuri women opposed the British reimposition of forced labour (*Lalup*).
- **Second Nupi Lan (1939)**: The movement beginning on 12 December 1939 against rice exports and worsening food scarcity. The 2026 event marks 87 years since 1939.
- **Ima**: Respectful Meiteilon term for "mother". Used in **"Remembering our Imas"** to honour both the named women documented in the archival records and unrecorded participants. _Avoid_: "martyrs" or "people killed in the uprising" (source photographs document participants/recognition, not cause of death).
- **Commemorative illustration**: The supplied hero artwork (*Women of Resolve: Manipuri Harvest Mural*). Must be labelled as a commemorative illustration, never as an archival photograph.
- **Archival record**: One of the 23 verified historical portrait records (`PORTRAIT_RECORDS`) from the E-Pao Nupi Lan gallery (2016), preserving supplied filenames and committee-corrected captions (with slot 20 O. Mukhi Devi omitted).
- **Documentary plate**: One of the 4 historical scene photographs (`HISTORICAL_SCENES`) displayed in the History section.

## Event & Governance Domain

- **Programme**: The fixed 11-entry schedule in Indian Standard Time (`Asia/Kolkata`, IST), governed verbatim by `event.seed_cea99c65.json` and `programme.webp`.
- **Phase**: One of the three chronological divisions of the Programme: `ceremony`, `sports`, or `closing`.
- **Shared time slot**: The `11:00 AM` IST slot shared concurrently by both women's mini-marathons (`women-marathon-18-u40` and `women-marathon-over40`). Never fabricate sequential sub-times.
- **Release gate**: One of the 8 committee approval blockers (`RELEASE_GATE_ITEMS`) that must remain explicitly closed until written sign-off (e.g., age-40 category boundary, venue pin, public phone consent, privacy wording, archival rights).

## UI & Motion Engineering Domain

- **Editorial surface**: Any authored UI container, button, input, dialog, or badge. Must maintain `0px` corner radius (`--radius: 0px`) and straight-line geometry.
- **Motion envelope**: The restrained animation contract permitted under `motion-accessibility`: straight translations (`x`, `y`), `scaleX` hairlines, and `opacity` only; full static visibility if JS fails; immediate opt-out via `prefers-reduced-motion: reduce`; zero scrolljacking or curved paths.
- **Prototype variant**: A switchable `?variant=` UI exploration (`A`, `B`, `C`) mounted only in development (`import.meta.env.DEV`) per the `prototype` skill.
