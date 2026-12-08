import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENT_CONFIG } from '../../src/config/event';
import {
  RegistrationPayloadSchema,
  evaluateCompetitionEligibility,
  normalizeIndianPhone,
  sanitizeFormulaPrefix,
} from '../../src/lib/validation/registration';

const SAMPLE_UUID = '11111111-1111-4111-8111-111111111111';

test('normalizeIndianPhone normalizes valid 10-digit and +91 formats to E.164', () => {
  assert.equal(normalizeIndianPhone('9000000000'), '+919000000000');
  assert.equal(normalizeIndianPhone('090000 00000'), '+919000000000');
  assert.equal(normalizeIndianPhone('+91 98765-43210'), '+919876543210');
  assert.equal(normalizeIndianPhone('919876543210'), '+919876543210');
  assert.equal(normalizeIndianPhone('12345'), null);
  assert.equal(normalizeIndianPhone('5000000000'), null);
});

test('RegistrationPayloadSchema rejects unknown keys, missing consent, and invalid modes', () => {
  const validAttendance = RegistrationPayloadSchema.safeParse({
    submissionId: SAMPLE_UUID,
    mode: 'attendance',
    fullName: 'Example Attendee',
    phone: '9000000000',
    guestCount: 2,
    consent: true,
    website: '',
  });
  assert.equal(validAttendance.success, true);

  const injectedStaffField = RegistrationPayloadSchema.safeParse({
    submissionId: SAMPLE_UUID,
    mode: 'attendance',
    fullName: 'Example Attendee',
    phone: '9000000000',
    guestCount: 2,
    consent: true,
    website: '',
    status: 'approved',
  });
  assert.equal(injectedStaffField.success, false);

  const missingConsent = RegistrationPayloadSchema.safeParse({
    submissionId: SAMPLE_UUID,
    mode: 'attendance',
    fullName: 'Example Attendee',
    phone: '9000000000',
    guestCount: 2,
    consent: false,
    website: '',
  });
  assert.equal(missingConsent.success, false);
  if (!missingConsent.success) {
    assert.equal(
      missingConsent.error.issues.find((i) => i.path[0] === 'consent')?.message,
      'Please confirm consent before submitting.',
    );
  }
});

test('evaluateCompetitionEligibility enforces age-40 pending gate and 18-39 / >40 bounds', () => {
  const approvedConfig = {
    ...EVENT_CONFIG,
    registration: { ...EVENT_CONFIG.registration, open: true, mode: 'native' as const },
    competitions: EVENT_CONFIG.competitions.map((c) => ({
      ...c,
      registrationEnabled: true,
      ruleApproved: true,
    })),
  };

  // 18 <= age < 40 passes when category is enabled
  const age29 = evaluateCompetitionEligibility(
    {
      submissionId: SAMPLE_UUID,
      mode: 'competition',
      fullName: 'Example Runner',
      phone: '+919000000000',
      competitionId: 'women-marathon-18-u40',
      ageOnEventDay: 29,
      eligibilityConfirmed: true,
      consent: true,
      website: '',
    },
    approvedConfig,
  );
  assert.equal(age29.ok, true);

  // Age 40 blocked while age40Resolved is false
  const age40Blocked = evaluateCompetitionEligibility(
    {
      submissionId: SAMPLE_UUID,
      mode: 'competition',
      fullName: 'Example Runner',
      phone: '+919000000000',
      competitionId: 'women-marathon-over40',
      ageOnEventDay: 40,
      eligibilityConfirmed: true,
      consent: true,
      website: '',
    },
    approvedConfig,
  );
  assert.equal(age40Blocked.ok, false);
  if (!age40Blocked.ok) {
    assert.equal(age40Blocked.code, 'AGE_40_PENDING');
  }

  // Minor rejected when minorsAllowed is false
  const minor = evaluateCompetitionEligibility(
    {
      submissionId: SAMPLE_UUID,
      mode: 'competition',
      fullName: 'Example Youth',
      phone: '+919000000000',
      competitionId: 'men-marathon-open',
      ageOnEventDay: 16,
      eligibilityConfirmed: true,
      consent: true,
      website: '',
    },
    approvedConfig,
  );
  assert.equal(minor.ok, false);
});

test('sanitizeFormulaPrefix neutralizes leading spreadsheet formula tokens on export', () => {
  assert.equal(sanitizeFormulaPrefix('=SUM(A1)'), "'=SUM(A1)");
  assert.equal(sanitizeFormulaPrefix('+919000000000'), "'+919000000000");
  assert.equal(sanitizeFormulaPrefix('Normal Name'), 'Normal Name');
});
