import crypto from 'node:crypto';
import {
  sanitizeFormulaPrefix,
  type RegistrationPayload,
} from '../../src/lib/validation/registration';
import { GoogleServiceAccountTokenClient } from '../google/auth';

/**
 * Canonical 21-column row matching public/assets/aistudio/GOOGLE_SHEETS_SCHEMA_f1ce1d2d.csv (A:U).
 */
export type CanonicalRegistrationRow = readonly [
  string, // A: registration_id
  string, // B: submission_id
  string, // C: created_at_utc
  string, // D: event_id
  string, // E: mode
  string, // F: full_name
  string, // G: phone_e164
  string, // H: guest_count
  string, // I: competition_id
  string, // J: age_on_event_day
  string, // K: eligibility_state
  string, // L: team_name
  string, // M: team_count
  string, // N: consent_version
  string, // O: consent_given
  string, // P: source
  string, // Q: status
  string, // R: checked_in_at_utc
  string, // S: checked_in_by
  string, // T: notes_internal
  string, // U: updated_at_utc
];

export interface StoredRegistration {
  readonly registrationId: string;
  readonly submissionId: string;
  readonly fingerprintHash: string;
}

export type AppendOutcome =
  | { kind: 'appended' }
  | { kind: 'already_exists'; existing: StoredRegistration }
  | { kind: 'ambiguous' }
  | { kind: 'unavailable' };

export interface RegistrationStore {
  findBySubmissionId(submissionId: string): Promise<StoredRegistration | null>;
  appendRow(
    row: CanonicalRegistrationRow,
    meta: StoredRegistration,
  ): Promise<AppendOutcome>;
}

export function computeCanonicalFingerprint(
  cols: Pick<
    CanonicalRegistrationRow,
    4 | 5 | 6 | 7 | 8 | 9 | 11 | 12
  > | readonly string[],
): string {
  const normalized = JSON.stringify([
    cols[4] ?? '',
    cols[5] ?? '',
    cols[6] ?? '',
    cols[7] ?? '',
    cols[8] ?? '',
    cols[9] ?? '',
    cols[11] ?? '',
    cols[12] ?? '',
  ]);
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function buildCanonicalRow(params: {
  registrationId: string;
  createdAtUtc: string;
  eventId: string;
  payload: RegistrationPayload;
  normalizedPhone: string;
  eligibilityState: 'not_required' | 'eligible_declared' | 'pending_review';
  consentVersion: string;
}): CanonicalRegistrationRow {
  const {
    registrationId,
    createdAtUtc,
    eventId,
    payload,
    normalizedPhone,
    eligibilityState,
    consentVersion,
  } = params;

  const isCompetition = payload.mode === 'competition';

  return [
    registrationId,
    payload.submissionId,
    createdAtUtc,
    eventId,
    payload.mode,
    sanitizeFormulaPrefix(payload.fullName),
    normalizedPhone,
    payload.mode === 'attendance' ? String(payload.guestCount) : '',
    isCompetition ? payload.competitionId : '',
    isCompetition && payload.ageOnEventDay !== undefined
      ? String(payload.ageOnEventDay)
      : '',
    eligibilityState,
    isCompetition && payload.teamName
      ? sanitizeFormulaPrefix(payload.teamName)
      : '',
    isCompetition && payload.teamCount !== undefined
      ? String(payload.teamCount)
      : '',
    consentVersion,
    'TRUE',
    'web',
    'received',
    '',
    '',
    '',
    createdAtUtc,
  ];
}

export class InMemoryRegistrationStore implements RegistrationStore {
  public readonly rows: CanonicalRegistrationRow[] = [];
  private readonly bySubmissionId = new Map<string, StoredRegistration>();
  private readonly mode: 'normal' | 'ambiguous' | 'unavailable';

  constructor(options?: { mode?: 'normal' | 'ambiguous' | 'unavailable' }) {
    this.mode = options?.mode ?? 'normal';
  }

  async findBySubmissionId(
    submissionId: string,
  ): Promise<StoredRegistration | null> {
    return this.bySubmissionId.get(submissionId) ?? null;
  }

  async appendRow(
    row: CanonicalRegistrationRow,
    meta: StoredRegistration,
  ): Promise<AppendOutcome> {
    if (this.mode === 'ambiguous') return { kind: 'ambiguous' };
    if (this.mode === 'unavailable') return { kind: 'unavailable' };

    const existing = this.bySubmissionId.get(meta.submissionId);
    if (existing) {
      return { kind: 'already_exists', existing };
    }

    this.rows.push(row);
    this.bySubmissionId.set(meta.submissionId, meta);
    return { kind: 'appended' };
  }
}

export interface GoogleSheetsConfig {
  readonly spreadsheetId: string;
  readonly clientEmail: string;
  readonly privateKeyPem: string;
}

export class GoogleSheetsRegistrationStore implements RegistrationStore {
  private readonly spreadsheetId: string;
  private readonly auth: GoogleServiceAccountTokenClient;

  constructor(config: GoogleSheetsConfig) {
    this.spreadsheetId = config.spreadsheetId;
    this.auth = new GoogleServiceAccountTokenClient({
      clientEmail: config.clientEmail,
      privateKeyPem: config.privateKeyPem,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
    });
  }

  async findBySubmissionId(
    submissionId: string,
  ): Promise<StoredRegistration | null> {
    const token = await this.auth.getAccessToken();
    const idRange = encodeURIComponent('Registrations!B2:B');
    const idRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        this.spreadsheetId,
      )}/values/${idRange}`,
      {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!idRes.ok) {
      throw new Error(`Sheets lookup failed with status ${idRes.status}`);
    }
    const idBody = (await idRes.json()) as { values?: string[][] };
    const idx = idBody.values?.findIndex((row) => row[0] === submissionId) ?? -1;
    if (idx < 0) return null;

    const sheetRow = idx + 2;
    const rowRange = encodeURIComponent(`Registrations!A${sheetRow}:M${sheetRow}`);
    const rowRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        this.spreadsheetId,
      )}/values/${rowRange}`,
      {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!rowRes.ok) {
      throw new Error(`Sheets row fetch failed with status ${rowRes.status}`);
    }
    const rowBody = (await rowRes.json()) as { values?: string[][] };
    const match = rowBody.values?.[0];
    if (!match || !match[0]) return null;
    return {
      registrationId: match[0],
      submissionId,
      fingerprintHash: computeCanonicalFingerprint(match),
    };
  }

  async appendRow(
    row: CanonicalRegistrationRow,
  ): Promise<AppendOutcome> {
    try {
      const token = await this.auth.getAccessToken();
      const range = encodeURIComponent('Registrations!A:U');
      const res = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          this.spreadsheetId,
        )}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          headers: {
            authorization: `Bearer ${token}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            majorDimension: 'ROWS',
            values: [Array.from(row)],
          }),
          signal: AbortSignal.timeout(8000),
        },
      );

      if (res.ok) {
        return { kind: 'appended' };
      }
      if (res.status === 429 || res.status >= 500) {
        return { kind: 'ambiguous' };
      }
      return { kind: 'unavailable' };
    } catch {
      // Network timeout or aborted request after send leaves write outcome unknown.
      return { kind: 'ambiguous' };
    }
  }
}
