# Operational Runbook: Nupi Lan 2026

**Owner:** NUPI Delhi, DMCC & MSAD Committee · **Engineering:** DMCC Team  
**Event:** Saturday, 12 December 2026, 10:00 AM IST start (Vote of Thanks begins 03:00 PM IST)

## 1. Pre-Launch Checklist (Before Enabling Registration)

1. Confirm all answers in [to-questionnaire-nupi-lan-launch-gates.md](../to-questionnaire-nupi-lan-launch-gates.md) and update `src/config/event.ts` (`publicationGates`, `venue`, `contacts`, `competitions`, `registration`).
2. Create a committee-owned private Google Sheet with tab `Registrations` and columns `A:U` matching `public/assets/aistudio/GOOGLE_SHEETS_SCHEMA_f1ce1d2d.csv` (freeze header row; protect formula tabs; set timezone to `Asia/Kolkata`).
3. Create a narrowly scoped Google Cloud service account (`https://www.googleapis.com/auth/spreadsheets`) and share **only** the registration spreadsheet with Editor access. Never share the Sheet with "Anyone with link".
4. Configure server secrets in host Settings (never `VITE_*`, never in git):
   - `REGISTRATION_OPEN=true`
   - `REGISTRATION_MODE=native`
   - `REGISTRATION_CLOSE_AT=<ISO-8601 IST close timestamp>`
   - `ALLOWED_ORIGIN=<exact deployed HTTPS origin>`
   - `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`
5. Test with a separate staging Sheet using synthetic records (`Test Participant`, `+919000000000`) and verify:
   - `201 received` appends 1 row `RAW` to `Registrations!A:U`
   - Repeated `submissionId` returns `200 already_received` without duplicating rows
   - Age 40 / minors / honeypot / closed flags return expected `422` / `403` errors

## 2. Emergency Kill Switch (Close Registration Immediately)

- **Fast server kill switch (no rebuild needed):** Set `REGISTRATION_OPEN=false` or `REGISTRATION_MODE=disabled` in host environment variables and redeploy/reload env. `POST /api/register` fails closed with `403` immediately.
- **Client UI sync:** Set `EVENT_CONFIG.registration.open = false` in `src/config/event.ts`, run `pnpm verify`, and deploy.
- **If Google Sheets quota (`429`) or API outage (`503`) occurs:** Flip `REGISTRATION_OPEN=false` (or switch to `REGISTRATION_MODE=google-form` if an approved committee Google Form fallback URL is configured) and direct attendees to verified organiser phone numbers.

## 3. Event-Day Operations (12 December 2026)

- Keep `Registrations` as the single canonical write tab; staff check-in operates via derived filter views (`Attendees`, `Participants`, `Teams`) and updates `checked_in_at_utc` / `checked_in_by` manually.
- Reconcile any duplicate `submission_id` rows if an uncertain (`202`) retry occurred after timeout.
- Keep paper check-in sheets printed at the registration desk in case mobile connectivity drops at Polo Ground.

## 4. Sole Production Host: Firebase Spark Free Static Hosting ($0)
- Build static output (`pnpm verify` writes pruned `dist/`) with zero `firebase` SDK dependencies, zero Firebase Storage buckets, zero Cloud Functions, and zero Blaze billing (`vercel.json` removed; Vercel is not used).
- Validate locally before any preview/live publish: `firebase emulators:start --only hosting --project nupi-lan`
- Preview channel (only when approved): `firebase hosting:channel:deploy preflight`
- Live deploy (only after all release gates in `to-questionnaire-nupi-lan-launch-gates.md` are approved): `firebase deploy --only hosting`
- Note: Free Spark Hosting serves static `dist/` only and does not run serverless `api/register.ts`. Keep `registration.open = false` (`disabled`) until approved, then enable `mode: 'google-form'` (committee Google Form backed by Google Sheets) or wire an approved `$0` Google Apps Script endpoint to Google Sheets.

## 5. Rollback Procedure

- Code rollback: revert to the previous verified production deployment/commit in the host dashboard.
- **Never** roll back, truncate, or overwrite `Registrations` spreadsheet data during a code rollback.

## 6. Post-Event Shutdown & Key Rotation

1. Disable registration (`REGISTRATION_OPEN=false`, `EVENT_CONFIG.registration.open = false`) after event close.
2. Export final staff records securely to authorized committee custody.
3. Revoke and delete the Google Cloud service-account private key and remove secret env vars from the hosting provider.
4. Execute the committee-approved post-event retention/anonymization schedule (proposed: within 30 days after 12 December 2026).
