import { z } from 'zod';
import type { EventConfig } from '../../config/event';

const CONTROL_CHARS_REGEX = /[\x00-\x1F\x7F]/;

export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-().+]/g, '');
  let tenDigits = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    tenDigits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    tenDigits = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }
  return `+91${tenDigits}`;
}

export function sanitizeFormulaPrefix(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

const BaseRegistrationSchema = z.object({
  submissionId: z.string().uuid(),
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must be 100 characters or fewer.')
    .refine(
      (val) => !CONTROL_CHARS_REGEX.test(val),
      'Full name contains invalid control characters.',
    ),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => normalizeIndianPhone(val) !== null,
      'Enter a valid 10-digit Indian mobile number (+91).',
    ),
  consent: z.literal(true, {
    error: 'Please confirm consent before submitting.',
  }),
  website: z.string().max(0),
  turnstileToken: z.string().max(4096).optional(),
});

const AttendanceRegistrationSchema = BaseRegistrationSchema.extend({
  mode: z.literal('attendance'),
  guestCount: z
    .number({
      error: 'Enter a whole number of attendees between 1 and 20.',
    })
    .int('Enter a whole number of attendees between 1 and 20.')
    .min(1, 'Enter a whole number of attendees between 1 and 20.')
    .max(20, 'Enter a whole number of attendees between 1 and 20.'),
}).strict();

export const CompetitionIdSchema = z.enum([
  'women-marathon-18-u40',
  'women-marathon-over40',
  'men-marathon-open',
  'women-tug-of-war',
]);

export type CompetitionId = z.infer<typeof CompetitionIdSchema>;

const CompetitionRegistrationSchema = BaseRegistrationSchema.extend({
  mode: z.literal('competition'),
  competitionId: CompetitionIdSchema,
  eligibilityConfirmed: z.literal(true, {
    error: 'Please confirm eligibility declaration before submitting.',
  }),
  ageOnEventDay: z
    .number({
      error: 'Enter a whole-number age on event day between 1 and 110.',
    })
    .int('Enter a whole-number age on event day between 1 and 110.')
    .min(1, 'Enter a whole-number age on event day between 1 and 110.')
    .max(110, 'Enter a whole-number age on event day between 1 and 110.')
    .optional(),
  teamName: z
    .string()
    .trim()
    .min(2, 'Team name must be at least 2 characters.')
    .max(80, 'Team name must be 80 characters or fewer.')
    .refine(
      (val) => !CONTROL_CHARS_REGEX.test(val),
      'Team name contains invalid control characters.',
    )
    .optional(),
  teamCount: z.number().int().min(1).max(30).optional(),
}).strict();

export const RegistrationPayloadSchema = z.discriminatedUnion('mode', [
  AttendanceRegistrationSchema,
  CompetitionRegistrationSchema,
]);

export type RegistrationPayload = z.infer<typeof RegistrationPayloadSchema>;
export type CompetitionPayload = z.infer<typeof CompetitionRegistrationSchema>;

export type EligibilityResult =
  | { ok: true; state: 'not_required' | 'eligible_declared' }
  | {
      ok: false;
      code:
        | 'CATEGORY_DISABLED'
        | 'AGE_REQUIRED'
        | 'MINORS_NOT_ALLOWED'
        | 'AGE_40_PENDING'
        | 'AGE_OUT_OF_RANGE'
        | 'TEAM_DETAILS_REQUIRED';
      message: string;
    };

export function evaluateCompetitionEligibility(
  payload: CompetitionPayload,
  config: EventConfig,
): EligibilityResult {
  const category = config.competitions.find(
    (item) => item.id === payload.competitionId,
  );
  if (!category || !category.registrationEnabled || !category.ruleApproved) {
    return {
      ok: false,
      code: 'CATEGORY_DISABLED',
      message:
        'This competition category is awaiting committee rule confirmation.',
    };
  }

  if (payload.competitionId === 'women-tug-of-war') {
    if (!payload.teamName || payload.teamCount === undefined) {
      return {
        ok: false,
        code: 'TEAM_DETAILS_REQUIRED',
        message: 'Team name and team count are required for Tug of War.',
      };
    }
    if (category.teamSize !== null && payload.teamCount !== category.teamSize) {
      return {
        ok: false,
        code: 'TEAM_DETAILS_REQUIRED',
        message: `Team count must match the confirmed size (${category.teamSize}).`,
      };
    }
    return { ok: true, state: 'eligible_declared' };
  }

  const age = payload.ageOnEventDay;
  if (age === undefined) {
    return {
      ok: false,
      code: 'AGE_REQUIRED',
      message: 'Age on event day (12 December 2026) is required for this race.',
    };
  }

  if (age < 18 && !config.registration.minorsAllowed) {
    return {
      ok: false,
      code: 'MINORS_NOT_ALLOWED',
      message:
        'Online registration for participants under 18 is currently closed.',
    };
  }

  if (
    (payload.competitionId === 'women-marathon-18-u40' ||
      payload.competitionId === 'women-marathon-over40') &&
    age === 40 &&
    !config.publicationGates.age40Resolved
  ) {
    return {
      ok: false,
      code: 'AGE_40_PENDING',
      message:
        'Eligibility for age 40 between the two women categories is awaiting committee confirmation.',
    };
  }

  if (
    payload.competitionId === 'women-marathon-18-u40' &&
    (age < 18 || age >= 40)
  ) {
    return {
      ok: false,
      code: 'AGE_OUT_OF_RANGE',
      message: 'This category covers ages 18 to below 40.',
    };
  }

  if (payload.competitionId === 'women-marathon-over40' && age <= 40) {
    return {
      ok: false,
      code: 'AGE_OUT_OF_RANGE',
      message: 'This category is for ages above 40.',
    };
  }

  return { ok: true, state: 'eligible_declared' };
}
