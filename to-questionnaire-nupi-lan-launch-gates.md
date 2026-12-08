# Nupi Lan 2026: Committee Launch Sign-Off Questionnaire

**Purpose:** Resolve the remaining 7 open governance, eligibility, contact, privacy, hosting, and archival approvals (`venuePinApproved` is now confirmed via `https://maps.app.goo.gl/jMRM7NmNkiN83x5H9`) required before enabling public registration or production deployment.

**From:** DMCC Engineering Team, **To:** NUPI Delhi, DMCC, and MSAD Organising Committee, **How your answers will be used:** Directly updates `src/config/event.ts`, server environment variables, and public copy prior to launch.

## Context

The Nupi Lan 2026 website (Saturday, 12 December 2026, 10:00 AM IST) has completed its UI/UX build, accessibility/audit hardening, confirmed venue pin (`Polo Ground, Delhi University, M5VX+MXX`), and server-side registration plumbing. All 11 programme entries, 23 archival Ima portraits, and 4 historical plates are wired, while public registration and phone contacts remain intentionally locked until the committee confirms the open policy decisions below.

## How to answer

Please reply inline under each `>` prompt before public launch. Partial answers and "not sure yet" notes are helpful: flag anything pending rather than leaving it blank.

## 1. Sports Eligibility & Competition Rules

### Where should an applicant aged exactly 40 race in the Women's Mini Marathon?

_Why this matters: the printed programme lists "18 yrs to below 40 yrs" and "above 40 yrs", leaving age 40 unassigned; currently age 40 is blocked from registration until decided._

>

### What date is used to calculate participant age (proposed: 12 December 2026), and are minors under 18 permitted in Male Mini-Marathon (Open) or Women's Tug of War?

_Why this matters: collecting online details for minors under 18 requires guardian-consent rules and stricter data handling._

>

### What is the required team size for Women's Tug of War, and should only the team captain register on behalf of the team?

>

### What is the registration deadline, maximum participant or guest headcount (if any), and are cash prizes confirmed for publication?

>

## 2. Delhi Venue (Confirmed Pin) & Public Contacts

### Venue confirmation status (`Approved`)

_Resolved: Committee supplied `https://maps.app.goo.gl/jMRM7NmNkiN83x5H9` -> `Polo Ground, Delhi University, M5VX+MXX, Police Ground, Kingsway Camp, GTB Nagar, Delhi, 110009` (`28.694249, 77.1999983`). Confirm if any specific entrance-gate text should be added._

> Confirmed (adjust wording here only if a specific gate number should be noted):

### Which of the three flyer phone numbers (8586960869, 8700607675, 9711619497) are verified for accuracy, active on WhatsApp, and approved for public display?

>

## 3. Privacy, Google Workspace & Sponsor Credits

### Who owns the committee Google Cloud project, private registration Google Sheet, and approved Google Doc, and do you approve the proposed 30-day post-event data deletion policy and consent text?

_Proposed consent text: "I agree that NUPI Delhi may use the information I provide to coordinate this event and contact me about my registration. See the privacy notice."_

>

### Should "Refreshments partly sponsored by Wari" be published in the footer?

> Approved (2026-12-09): Refreshments sponsor Wari and logo enabled in footer alongside Powered by DMCC, MSAD & Meitei Heritage.

## 4. Archival Reproduction & Captions

### Do you confirm public reproduction rights for the 23 E-Pao (2016) portraits and 4 documentary plates, and sign off on all 23 captions (including Eigyabok Indumukhi Devi and Eigyabok Chaonuhal Devi)?

>

## 5. Free-Tier Firebase Spark Hosting

### Hosting target confirmed (`Firebase Spark Static Hosting — $0`), registration delivery choice pending

_Decision recorded (2026-12-09): Deploy on Firebase Spark free static Hosting (`https://nupi-lan.web.app`) only, with zero Vercel deployment, zero Blaze billing, zero Firebase SDK imports in `src/`, and static assets bundled directly into `dist/`. Because Spark static Hosting does not execute `api/register`, confirm whether intake should use a committee Google Form fallback (`mode: 'google-form'`) or an external `$0` Google Apps Script endpoint writing to Google Sheets._

> Confirmed: Firebase Spark Hosting ($0, no Vercel / no Blaze / no Firebase Storage). Registration delivery choice (Google Form fallback URL vs. Apps Script Web App -> Google Sheets):

## Anything else?

Any last-minute programme notes, volunteer intake needs, or corrections before launch?

>
