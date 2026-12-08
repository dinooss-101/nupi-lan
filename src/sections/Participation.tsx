import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import { m } from 'motion/react';
import { EVENT_CONFIG, RELEASE_GATE_ITEMS } from '../config/event';
import { APPROVED_EDITORIAL_COPY } from '../content/approved';
import { getEventLifecycle } from '../lib/time';
import { getApprovedFallbackFormUrl } from '../lib/links';
import { useMotionStage } from '../lib/motion/MotionStage';
import {
  createSubmissionId,
  submitRegistration,
  type RegistrationSubmissionResult,
} from '../lib/registration-client';
import type {
  CompetitionId,
  RegistrationPayload,
} from '../lib/validation/registration';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { TextAnimate } from '../components/ui/text-animate';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { TurnstileWidget } from '../components/ui/TurnstileWidget';
import { ExternalLinkIcon, LockAngularIcon } from '../components/ui/icons';

function getTurnstileSiteKey(): string | undefined {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    const key = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
    return key?.trim() || undefined;
  }
  return undefined;
}

export type ParticipationMode = 'attendance' | 'competition';

interface FormDraft {
  fullName: string;
  phone: string;
  guestCount: string;
  ageOnEventDay: string;
  teamName: string;
  teamCount: string;
  consent: boolean;
  website: string;
}

const INITIAL_DRAFT: FormDraft = {
  fullName: '',
  phone: '',
  guestCount: '1',
  ageOnEventDay: '',
  teamName: '',
  teamCount: '',
  consent: false,
  website: '',
};

const CONSENT_COPY =
  'I agree that NUPI Delhi may use the information I provide to coordinate this event and contact me about my registration. See the privacy notice.';

export function Participation({
  mode,
  onModeChange,
}: {
  mode: ParticipationMode;
  onModeChange: (next: ParticipationMode) => void;
}) {
  const [selectedCompetitionId, setSelectedCompetitionId] =
    useState<CompetitionId>(EVENT_CONFIG.competitions[0].id);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [drafts, setDrafts] = useState<Record<ParticipationMode, FormDraft>>({
    attendance: INITIAL_DRAFT,
    competition: INITIAL_DRAFT,
  });
  const [submissionIds, setSubmissionIds] = useState<
    Record<ParticipationMode, string>
  >(() => ({
    attendance: createSubmissionId(),
    competition: createSubmissionId(),
  }));
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<
    Record<ParticipationMode, RegistrationSubmissionResult | null>
  >({
    attendance: null,
    competition: null,
  });
  const [pendingRetryPayloads, setPendingRetryPayloads] = useState<
    Record<ParticipationMode, RegistrationPayload | null>
  >({
    attendance: null,
    competition: null,
  });
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const turnstileSiteKey = getTurnstileSiteKey();
  const handleTurnstileTokenChange = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  const currentSubmissionId = submissionIds[mode];
  const submissionOutcome = outcomes[mode];
  const activeDraft = drafts[mode];

  const updateDraft = (targetMode: ParticipationMode, patch: Partial<FormDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [targetMode]: { ...prev[targetMode], ...patch },
    }));
  };

  const getDisplayedDraft = (targetMode: ParticipationMode): FormDraft => {
    const frozen = pendingRetryPayloads[targetMode];
    if (!frozen) return drafts[targetMode];
    return {
      fullName: frozen.fullName,
      phone: frozen.phone,
      guestCount: frozen.mode === 'attendance' ? String(frozen.guestCount) : '1',
      ageOnEventDay:
        frozen.mode === 'competition' && frozen.ageOnEventDay !== undefined
          ? String(frozen.ageOnEventDay)
          : '',
      teamName:
        frozen.mode === 'competition' && frozen.teamName ? frozen.teamName : '',
      teamCount:
        frozen.mode === 'competition' && frozen.teamCount !== undefined
          ? String(frozen.teamCount)
          : '',
      consent: frozen.consent,
      website: frozen.website,
    };
  };

  const summaryId = useId();
  const { refreshScrollChoreography } = useMotionStage();

  useEffect(() => {
    refreshScrollChoreography();
  }, [mode, submissionOutcome, refreshScrollChoreography]);

  useEffect(() => {
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsDemoMode(params.get('demo') === 'registration');
    }
  }, []);

  const lifecycle = getEventLifecycle(EVENT_CONFIG.date);
  const isPastEvent = lifecycle === 'past';
  const isRegistrationOpen = EVENT_CONFIG.registration.open && !isPastEvent;
  const approvedFallbackFormUrl = isPastEvent
    ? null
    : getApprovedFallbackFormUrl(EVENT_CONFIG);
  const formsInteractive =
    (isRegistrationOpen && !approvedFallbackFormUrl) ||
    (isDemoMode && !isPastEvent);

  const selectedCompetition =
    EVENT_CONFIG.competitions.find((c) => c.id === selectedCompetitionId) ??
    EVENT_CONFIG.competitions[0];

  const pendingGateCount = RELEASE_GATE_ITEMS.filter(
    (g) => g.status === 'pending',
  ).length;

  const focusFirstInvalidField = (errors: Record<string, string>) => {
    const fieldIdMap: Record<string, string> = {
      fullName: mode === 'attendance' ? 'full-name-attendance' : 'full-name-comp',
      phone: mode === 'attendance' ? 'phone-attendance' : 'phone-comp',
      guestCount: 'guest-count-attendance',
      ageOnEventDay: 'age-comp',
      teamName: 'team-name-comp',
      teamCount: 'team-count-comp',
      consent: mode === 'attendance' ? 'consent-attendance' : 'consent-comp',
    };
    for (const key of Object.keys(errors)) {
      const targetId = fieldIdMap[key];
      if (targetId && typeof document !== 'undefined') {
        const el = document.getElementById(targetId);
        if (el) {
          el.focus();
          return;
        }
      }
    }
  };

  const resetForNextSubmission = () => {
    setDrafts((prev) => ({ ...prev, [mode]: INITIAL_DRAFT }));
    setFieldErrors({});
    setFormBannerError(null);
    setOutcomes((prev) => ({ ...prev, [mode]: null }));
    setPendingRetryPayloads((prev) => ({ ...prev, [mode]: null }));
    setSubmissionIds((prev) => ({ ...prev, [mode]: createSubmissionId() }));
    setTurnstileToken(null);
    setTurnstileResetSignal((n) => n + 1);
  };

  const maxGuests = EVENT_CONFIG.registration.guestCountMax ?? 20;

  const parseStrictPositiveInt = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const n = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(n) && n >= 1 ? n : null;
  };

  const buildValidatedPayload = async (): Promise<
    | { ok: true; payload: RegistrationPayload }
    | { ok: false; errors: Record<string, string>; summary: string }
  > => {
    const {
      RegistrationPayloadSchema,
      evaluateCompetitionEligibility,
      normalizeIndianPhone,
    } = await import('../lib/validation/registration');

    const errors: Record<string, string> = {};
    let parsedGuestCount = 1;
    let parsedTeamCount = 0;
    let parsedAge = 0;

    if (mode === 'attendance') {
      const guest = parseStrictPositiveInt(activeDraft.guestCount);
      if (guest === null || guest > maxGuests) {
        errors.guestCount = `Enter a whole number of attendees between 1 and ${maxGuests}.`;
      } else {
        parsedGuestCount = guest;
      }
    } else if (selectedCompetition.id === 'women-tug-of-war') {
      const teamCount = parseStrictPositiveInt(activeDraft.teamCount);
      if (teamCount === null) {
        errors.teamCount = 'Enter a whole number for team size.';
      } else {
        parsedTeamCount = teamCount;
      }
    } else {
      const age = parseStrictPositiveInt(activeDraft.ageOnEventDay);
      if (age === null) {
        errors.ageOnEventDay = 'Enter a valid whole-number age on event day.';
      } else {
        parsedAge = age;
      }
    }

    const baseCandidate =
      mode === 'attendance'
        ? {
            submissionId: currentSubmissionId,
            mode: 'attendance' as const,
            fullName: activeDraft.fullName.trim(),
            phone: activeDraft.phone.trim(),
            guestCount: parsedGuestCount,
            consent: activeDraft.consent,
            website: activeDraft.website,
            ...(turnstileSiteKey && turnstileToken ? { turnstileToken } : {}),
          }
        : {
            submissionId: currentSubmissionId,
            mode: 'competition' as const,
            fullName: activeDraft.fullName.trim(),
            phone: activeDraft.phone.trim(),
            competitionId: selectedCompetition.id,
            ...(selectedCompetition.id === 'women-tug-of-war'
              ? {
                  teamName: activeDraft.teamName.trim(),
                  teamCount: parsedTeamCount,
                }
              : {
                  ageOnEventDay: parsedAge,
                }),
            eligibilityConfirmed: true,
            consent: activeDraft.consent,
            website: activeDraft.website,
            ...(turnstileSiteKey && turnstileToken ? { turnstileToken } : {}),
          };

    if (turnstileSiteKey && !turnstileToken) {
      errors.turnstile = 'Complete the human verification check before submitting.';
    }

    const parsed = RegistrationPayloadSchema.safeParse(baseCandidate);

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'form';
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }
    }

    if (!normalizeIndianPhone(activeDraft.phone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number (+91).';
    }

    if (parsed.success && parsed.data.mode === 'competition' && !isDemoMode) {
      const eligibility = evaluateCompetitionEligibility(
        parsed.data,
        EVENT_CONFIG,
      );
      if (!eligibility.ok) {
        const fieldKey =
          parsed.data.competitionId === 'women-tug-of-war'
            ? 'teamName'
            : 'ageOnEventDay';
        errors[fieldKey] = eligibility.message;
      }
    }

    if (Object.keys(errors).length > 0 || !parsed.success) {
      return {
        ok: false,
        errors,
        summary: 'Please review the highlighted fields before submitting.',
      };
    }

    return { ok: true, payload: parsed.data };
  };

  const isCompetitionCategoryLocked =
    submitting ||
    outcomes.competition?.kind === 'received' ||
    outcomes.competition?.kind === 'already_received' ||
    outcomes.competition?.kind === 'unconfirmed' ||
    pendingRetryPayloads.competition !== null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !formsInteractive) return;

    setFieldErrors({});
    setFormBannerError(null);

    const preservedRetryPayload = pendingRetryPayloads[mode];
    const isUncertainRetry = preservedRetryPayload !== null;

    let payloadToSend: RegistrationPayload;
    if (preservedRetryPayload) {
      if (turnstileSiteKey && !turnstileToken) {
        setFieldErrors({
          turnstile: 'Complete the human verification check before retrying.',
        });
        setFormBannerError(
          'Complete the human verification check before retrying.',
        );
        return;
      }
      payloadToSend =
        turnstileSiteKey && turnstileToken
          ? { ...preservedRetryPayload, turnstileToken }
          : preservedRetryPayload;
    } else {
      const validated = await buildValidatedPayload();
      if (!validated.ok) {
        setFieldErrors(validated.errors);
        setFormBannerError(validated.summary);
        focusFirstInvalidField(validated.errors);
        return;
      }
      payloadToSend = validated.payload;
    }

    setSubmitting(true);
    try {
      const result = await submitRegistration(payloadToSend);

      if (result.kind === 'received' || result.kind === 'already_received') {
        setPendingRetryPayloads((prev) => ({ ...prev, [mode]: null }));
        setOutcomes((prev) => ({ ...prev, [mode]: result }));
      } else if (result.kind === 'unconfirmed') {
        setPendingRetryPayloads((prev) => ({ ...prev, [mode]: payloadToSend }));
        setOutcomes((prev) => ({ ...prev, [mode]: result }));
      } else if (isUncertainRetry) {
        if (result.kind === 'conflict') {
          setPendingRetryPayloads((prev) => ({ ...prev, [mode]: null }));
          setOutcomes((prev) => ({ ...prev, [mode]: result }));
          setFormBannerError(result.message);
        } else {
          setOutcomes((prev) => ({
            ...prev,
            [mode]: {
              kind: 'unconfirmed',
              submissionId: payloadToSend.submissionId,
              message: result.message,
            },
          }));
          setFormBannerError(result.message);
        }
      } else {
        setOutcomes((prev) => ({ ...prev, [mode]: result }));
        if (result.kind === 'validation_error') {
          setFieldErrors(result.fieldErrors ?? {});
          setFormBannerError(result.message);
          if (result.fieldErrors) {
            focusFirstInvalidField(result.fieldErrors);
          }
        } else if (
          result.kind === 'conflict' ||
          result.kind === 'rate_limited' ||
          result.kind === 'unavailable'
        ) {
          setFormBannerError(result.message);
        }
      }

      if (turnstileSiteKey && result.kind !== 'unconfirmed') {
        setTurnstileToken(null);
        setTurnstileResetSignal((n) => n + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderOutcomePanel = (currentMode: ParticipationMode) => {
    const modeOutcome = outcomes[currentMode];
    if (!modeOutcome) return null;

    if (
      modeOutcome.kind === 'received' ||
      modeOutcome.kind === 'already_received'
    ) {
      return (
        <div
          role="status"
          className="border border-[var(--wine)] bg-[var(--paper)] p-5 flex flex-col gap-3"
        >
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--wine)]">
            {modeOutcome.kind === 'already_received'
              ? 'Duplicate retry acknowledged'
              : 'Confirmation recorded'}
          </p>
          <h4 className="font-serif text-2xl font-bold text-[var(--ink)]">
            Your registration has been received.
          </h4>
          <p className="text-sm text-[var(--ink)] tabular-nums">
            Reference ID:{' '}
            <span className="font-mono font-semibold text-[var(--wine)]">
              {modeOutcome.registrationId}
            </span>
          </p>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            Registration records your interest only and is not a guarantee of competition eligibility, timing slot, or venue capacity. Final verification takes place on the event day in Delhi.
          </p>
          <Button
            type="button"
            variant="outline"
            size="compact"
            onClick={resetForNextSubmission}
            className="self-start"
          >
            Register another entry
          </Button>
        </div>
      );
    }

    if (modeOutcome.kind === 'unconfirmed') {
      return (
        <Alert>
          <AlertTitle>Confirmation status uncertain</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{modeOutcome.message}</span>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              Token preserved: {modeOutcome.submissionId}
            </span>
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="submit"
                size="compact"
                variant="outline"
                disabled={submitting}
              >
                Retry with same confirmation token
              </Button>
              <Button
                type="button"
                size="compact"
                variant="ghost"
                disabled={submitting}
                onClick={resetForNextSubmission}
              >
                Start fresh with new token
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      );
    }

    return null;
  };

  const renderFormControls = (currentMode: ParticipationMode) => {
    const modeOutcome = outcomes[currentMode];
    const isCompleted =
      modeOutcome?.kind === 'received' ||
      modeOutcome?.kind === 'already_received';
    if (isCompleted) {
      return renderOutcomePanel(currentMode);
    }

    const isDraftLocked =
      submitting || pendingRetryPayloads[currentMode] !== null;
    const shownDraft = getDisplayedDraft(currentMode);

    const nameId =
      currentMode === 'attendance' ? 'full-name-attendance' : 'full-name-comp';
    const phoneId =
      currentMode === 'attendance' ? 'phone-attendance' : 'phone-comp';
    const consentId =
      currentMode === 'attendance' ? 'consent-attendance' : 'consent-comp';

    return (
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
        aria-describedby={formBannerError ? summaryId : undefined}
        className="flex flex-col gap-5"
      >
        {isDemoMode && (
          <Alert>
            <AlertTitle>Demo preview active — synthetic validation only</AlertTitle>
            <AlertDescription>
              Local test seam only. Do not enter real personal phone numbers or names.
            </AlertDescription>
          </Alert>
        )}

        {formBannerError && (
          <div
            id={summaryId}
            role="alert"
            className="border border-[var(--error)] bg-[var(--paper)] px-4 py-3 text-sm font-medium text-[var(--error)] flex flex-col gap-2.5"
          >
            <span>{formBannerError}</span>
            {outcomes[currentMode]?.kind === 'conflict' && (
              <Button
                type="button"
                size="compact"
                variant="outline"
                disabled={submitting}
                onClick={resetForNextSubmission}
                className="self-start"
              >
                Start fresh with new token
              </Button>
            )}
          </div>
        )}

        {outcomes[currentMode]?.kind === 'unconfirmed' &&
          renderOutcomePanel(currentMode)}

        {/* Offscreen honeypot excluded from keyboard tabbing and assistive tree */}
        <div
          aria-hidden="true"
          className="sr-only"
        >
          <label htmlFor={`website-${currentMode}`}>Website</label>
          <input
            id={`website-${currentMode}`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={shownDraft.website}
            onChange={(event) =>
              updateDraft(currentMode, { website: event.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={nameId}>
              {currentMode === 'attendance' ? 'Full name' : 'Participant full name'}
            </Label>
            <Input
              id={nameId}
              type="text"
              autoComplete="name"
              required
              disabled={isDraftLocked}
              aria-invalid={Boolean(fieldErrors.fullName)}
              value={shownDraft.fullName}
              onChange={(event) =>
                updateDraft(currentMode, { fullName: event.target.value })
              }
            />
            {fieldErrors.fullName && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor={phoneId}>Mobile number (+91)</Label>
            <Input
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 9XXXXXXXXX"
              required
              disabled={isDraftLocked}
              aria-invalid={Boolean(fieldErrors.phone)}
              value={shownDraft.phone}
              onChange={(event) =>
                updateDraft(currentMode, { phone: event.target.value })
              }
            />
            {fieldErrors.phone && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        {currentMode === 'attendance' ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="guest-count-attendance">
              Number of attendees in your group (1 to {maxGuests})
            </Label>
            <Input
              id="guest-count-attendance"
              type="number"
              min={1}
              max={maxGuests}
              required
              disabled={isDraftLocked}
              aria-invalid={Boolean(fieldErrors.guestCount)}
              value={shownDraft.guestCount}
              onChange={(event) =>
                updateDraft(currentMode, { guestCount: event.target.value })
              }
            />
            {fieldErrors.guestCount && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.guestCount}
              </p>
            )}
          </div>
        ) : selectedCompetition.id === 'women-tug-of-war' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="team-name-comp">
                Team name (captain registration)
              </Label>
              <Input
                id="team-name-comp"
                type="text"
                required
                disabled={isDraftLocked}
                aria-invalid={Boolean(fieldErrors.teamName)}
                value={shownDraft.teamName}
                onChange={(event) =>
                  updateDraft(currentMode, { teamName: event.target.value })
                }
              />
              {fieldErrors.teamName && (
                <p className="text-xs font-medium text-[var(--error)]">
                  {fieldErrors.teamName}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="team-count-comp">Team size count</Label>
              <Input
                id="team-count-comp"
                type="number"
                min={2}
                max={20}
                required
                disabled={isDraftLocked}
                aria-invalid={Boolean(fieldErrors.teamCount)}
                value={shownDraft.teamCount}
                onChange={(event) =>
                  updateDraft(currentMode, { teamCount: event.target.value })
                }
              />
              {fieldErrors.teamCount && (
                <p className="text-xs font-medium text-[var(--error)]">
                  {fieldErrors.teamCount}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Label htmlFor="age-comp">
              Age on event day (12 December 2026)
            </Label>
            <Input
              id="age-comp"
              type="number"
              min={18}
              max={105}
              required
              disabled={isDraftLocked}
              aria-invalid={Boolean(fieldErrors.ageOnEventDay)}
              value={shownDraft.ageOnEventDay}
              onChange={(event) =>
                updateDraft(currentMode, { ageOnEventDay: event.target.value })
              }
            />
            {fieldErrors.ageOnEventDay && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.ageOnEventDay}
              </p>
            )}
          </div>
        )}

        <div className="flex items-start gap-3 border border-[var(--stone)] bg-[var(--paper)] p-3.5">
          <input
            id={consentId}
            type="checkbox"
            checked={shownDraft.consent}
            disabled={isDraftLocked}
            onChange={(event) =>
              updateDraft(currentMode, { consent: event.target.checked })
            }
            aria-invalid={Boolean(fieldErrors.consent)}
            className="mt-0.5 size-5 shrink-0 accent-[var(--wine)] border border-[var(--control-border)] cursor-pointer"
          />
          <div className="flex flex-col gap-1">
            <label
              htmlFor={consentId}
              className="text-xs sm:text-sm leading-relaxed text-[var(--ink)] cursor-pointer"
            >
              {CONSENT_COPY}
            </label>
            {fieldErrors.consent && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.consent}
              </p>
            )}
          </div>
        </div>

        {turnstileSiteKey && mode === currentMode && (
          <div className="flex flex-col gap-1.5">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              resetSignal={turnstileResetSignal}
              onTokenChange={handleTurnstileTokenChange}
            />
            {fieldErrors.turnstile && (
              <p className="text-xs font-medium text-[var(--error)]">
                {fieldErrors.turnstile}
              </p>
            )}
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto self-start"
        >
          {submitting
            ? 'Submitting...'
            : currentMode === 'attendance'
              ? 'Confirm attendance'
              : 'Submit sports entry'}
        </Button>
      </form>
    );
  };

  const renderClosedOrFallbackAction = (
    closedLabel: string,
    fallbackNote: string,
    closedNote: string,
  ) => (
    <div className="flex flex-col gap-3 pt-1">
      {approvedFallbackFormUrl ? (
        <>
          <Button asChild className="w-full sm:w-auto self-start">
            <a
              href={approvedFallbackFormUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Continue to official registration form</span>
              <ExternalLinkIcon size={16} data-icon="inline-end" />
            </a>
          </Button>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {fallbackNote}
          </p>
        </>
      ) : (
        <>
          <Button
            type="button"
            disabled
            className="w-full sm:w-auto self-start"
          >
            <LockAngularIcon size={16} data-icon="inline-start" />
            <span>{closedLabel}</span>
          </Button>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {closedNote}
          </p>
        </>
      )}
    </div>
  );

  return (
    <section
      id="participate"
      aria-labelledby="participate-heading"
      className="border-b border-[var(--stone)] py-16 sm:py-20 lg:py-28"
    >
      <div className="editorial-container flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--wine)]">
              {APPROVED_EDITORIAL_COPY.participationEyebrow}
            </p>
            <span
              aria-hidden="true"
              data-motion-rule
              className="h-px w-12 bg-[var(--wine)]"
            />
          </div>
          <TextAnimate
            as="h2"
            id="participate-heading"
            className="font-serif text-[clamp(2rem,3.8vw,3.5rem)] font-bold leading-[1.04] text-[var(--wine)]"
          >
            {APPROVED_EDITORIAL_COPY.participationHeading}
          </TextAnimate>
          <p className="max-w-[60ch] text-base sm:text-lg leading-[1.65] text-[var(--ink)]">
            {APPROVED_EDITORIAL_COPY.participationIntro} General attendance is optional and separate from sports registration.
          </p>
        </div>

        {isPastEvent ? (
          <Alert>
            <AlertTitle>Registration closed after the 2026 observation</AlertTitle>
            <AlertDescription>
              The 4th Delhi Nupi Lan Observation was scheduled for {EVENT_CONFIG.displayDate}. Online registration is permanently closed.
            </AlertDescription>
          </Alert>
        ) : !isRegistrationOpen && !isDemoMode ? (
          <Alert>
            <LockAngularIcon size={18} className="text-[var(--wine)]" />
            <AlertTitle>
              Online registration opens after committee confirmation
            </AlertTitle>
            <AlertDescription>
              You can review the attendance details and competition rules below now. Online sign-up will open once the organising committee confirms the age-40 race boundary, team roster rules, and privacy notice.
            </AlertDescription>
          </Alert>
        ) : null}

        <Tabs
          value={mode}
          onValueChange={(value) => {
            setFieldErrors({});
            setFormBannerError(null);
            onModeChange(value as ParticipationMode);
          }}
          className="gap-8"
        >
          <TabsList className="grid grid-cols-1 sm:grid-cols-2">
            <TabsTrigger
              value="attendance"
              id="tab-attendance"
              className="border-b sm:border-b-0 sm:border-r border-[var(--control-border)]"
            >
              Attend the gathering
            </TabsTrigger>
            <TabsTrigger value="competition" id="tab-competition">
              Register for a competition
            </TabsTrigger>
          </TabsList>

          <div
            data-motion-reveal
            className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-7">
              <TabsContent value="attendance">
                <m.div
                  initial={{ opacity: 0.8, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <Card>
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted-foreground)]">
                          General Attendance
                        </p>
                        <Badge variant="outlineWine">
                          {isPastEvent
                            ? 'Closed'
                            : formsInteractive
                              ? isDemoMode
                                ? 'Demo preview'
                                : 'Open'
                              : approvedFallbackFormUrl
                                ? 'Open (Google Form)'
                                : 'Opening soon'}
                        </Badge>
                      </div>
                      <CardTitle>Attend the observation in Delhi</CardTitle>
                      <CardDescription>
                        Visitors are welcome at the gathering. When online attendance RSVP opens, it helps organisers estimate seating and refreshments without guaranteeing capacity.
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-6">
                      {formsInteractive ? (
                        renderFormControls('attendance')
                      ) : (
                        <>
                          <div className="flex flex-col gap-3">
                            <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--muted-foreground)]">
                              Details requested when registration opens
                            </p>
                            <ul className="divide-y divide-[var(--stone)] border-y border-[var(--stone)] text-sm text-[var(--ink)]">
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">Full name</span>
                                <span className="text-xs text-[var(--muted-foreground)]">Required</span>
                              </li>
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">Mobile number (+91)</span>
                                <span className="text-xs text-[var(--muted-foreground)]">For event updates</span>
                              </li>
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">Group headcount</span>
                                <span className="text-xs text-[var(--muted-foreground)]">Optional estimate</span>
                              </li>
                            </ul>
                          </div>

                          {renderClosedOrFallbackAction(
                            isPastEvent
                              ? 'Registration closed'
                              : 'Registration opening soon',
                            'Attendance registration uses the committee-approved official Google Form.',
                            'No personal information is collected or stored while committee confirmation is pending.',
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                </m.div>
              </TabsContent>

              <TabsContent value="competition">
                <m.div
                  initial={{ opacity: 0.8, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <Card>
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted-foreground)]">
                          Sports Entry &amp; Eligibility Inspector
                        </p>
                        <Badge variant="outlineWine">
                          {selectedCompetition.timeDisplayIST}
                        </Badge>
                      </div>
                      <CardTitle>{selectedCompetition.label}</CardTitle>
                      <CardDescription>
                        Select a competition category to inspect its printed rule and the eligibility questions awaiting committee sign-off.
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-6">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="competition-category-preview">
                          Competition category
                        </Label>
                        <select
                          id="competition-category-preview"
                          disabled={isCompetitionCategoryLocked}
                          value={selectedCompetitionId}
                          onChange={(event) => {
                            if (isCompetitionCategoryLocked) return;
                            setSelectedCompetitionId(
                              event.target.value as CompetitionId,
                            );
                            setFieldErrors({});
                          }}
                          className="flex min-h-[48px] w-full border border-[var(--control-border)] bg-[var(--paper)] px-3.5 py-2.5 text-base text-[var(--ink)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                        >
                          {EVENT_CONFIG.competitions.map((comp) => (
                            <option key={comp.id} value={comp.id}>
                              {comp.label} ({comp.timeDisplayIST})
                            </option>
                          ))}
                        </select>
                        {isCompetitionCategoryLocked && (
                          <p className="text-xs text-muted-foreground">
                            Category locked until the current competition entry completes or is cleared.
                          </p>
                        )}
                      </div>

                      <div className="border border-[var(--stone)] bg-[var(--paper)] p-4 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--wine)]">
                            Printed rule: {selectedCompetition.printedRule}
                          </span>
                          <Badge variant="secondary">Confirmation pending</Badge>
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--ink)]">
                          {selectedCompetition.clarificationPending}
                        </p>
                      </div>

                      {formsInteractive ? (
                        renderFormControls('competition')
                      ) : (
                        <>
                          <div className="flex flex-col gap-3">
                            <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--muted-foreground)]">
                              Required for this entry once approved
                            </p>
                            <ul className="divide-y divide-[var(--stone)] border-y border-[var(--stone)] text-sm text-[var(--ink)]">
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">Participant full name</span>
                                <span className="text-xs text-[var(--muted-foreground)]">Required</span>
                              </li>
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">Mobile number (+91)</span>
                                <span className="text-xs text-[var(--muted-foreground)]">Required</span>
                              </li>
                              <li className="py-3 flex items-center justify-between gap-4">
                                <span className="font-medium">
                                  {selectedCompetition.id === 'women-tug-of-war'
                                    ? 'Team name & captain details'
                                    : 'Age on 12 December 2026'}
                                </span>
                                <span className="text-xs text-[var(--muted-foreground)]">
                                  Rule confirmation pending
                                </span>
                              </li>
                            </ul>
                          </div>

                          {renderClosedOrFallbackAction(
                            isPastEvent
                              ? 'Sports registration closed'
                              : 'Sports registration opening soon',
                            'Sports registration uses the committee-approved official Google Form and remains subject to official eligibility rules.',
                            'Submitting later remains subject to official eligibility rules and event-day check-in.',
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                </m.div>
              </TabsContent>
            </div>

            {/* Right 5 cols: interactive competition categories */}
            <BlurFade delay={0.06} offset={8} className="lg:col-span-5 flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h3 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                  Printed competition categories
                </h3>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Click any event to inspect its printed rule. Cash prizes are withheld until confirmed by the committee.
                </p>
              </div>

              <ul className="flex flex-col gap-3">
                {EVENT_CONFIG.competitions.map((comp, index) => {
                  const isSelected =
                    mode === 'competition' && comp.id === selectedCompetitionId;
                  return (
                    <li key={comp.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        disabled={isCompetitionCategoryLocked && comp.id !== selectedCompetitionId}
                        onClick={() => {
                          if (!isCompetitionCategoryLocked) {
                            setSelectedCompetitionId(comp.id);
                            setFieldErrors({});
                          }
                          if (mode !== 'competition') {
                            onModeChange('competition');
                          }
                        }}
                        className={`w-full border p-4 text-left transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
                          isSelected
                            ? 'border-[var(--wine)] border-l-4 border-l-[var(--wine)] bg-[var(--white)]'
                            : 'border-[var(--stone)] bg-[var(--paper)] hover:border-[var(--control-border)] hover:bg-[var(--white)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-sans text-[15px] font-semibold text-[var(--ink)]">
                            <span className="mr-2 text-xs font-semibold tracking-[0.08em] uppercase text-[var(--muted-foreground)] tabular-nums">
                              0{index + 1}
                            </span>
                            {comp.label}
                          </span>
                          <Badge variant={isSelected ? 'default' : 'secondary'}>
                            {comp.timeDisplayIST}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                          Printed rule:{' '}
                          <span className="font-medium text-[var(--ink)]">
                            {comp.printedRule}
                          </span>
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </BlurFade>
          </div>
        </Tabs>

        <Separator />

        {/* Secondary single disclosure preserving all 8 committee release gates cleanly */}
        <Accordion type="single" collapsible className="border-b border-[var(--stone)]">
          <AccordionItem value="committee-release-gates" className="border-b-0">
            <AccordionTrigger>
              <span className="flex flex-wrap items-center gap-3">
                <span>Committee pre-launch status</span>
                <Badge variant="outlineWine">
                  {pendingGateCount} of {RELEASE_GATE_ITEMS.length} approvals pending
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="mb-4 text-sm text-[var(--ink)]">
                Public registration and organiser contacts remain disabled until the NUPI Delhi, DMCC, MSAD &amp; Meitei Heritage committee signs off on each remaining gate below:
              </p>
              <dl className="divide-y divide-[var(--stone)] border-y border-[var(--stone)]">
                {RELEASE_GATE_ITEMS.map((gate) => (
                  <div
                    key={gate.key}
                    className="py-3 grid grid-cols-1 gap-1 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-4"
                  >
                    <dt className="flex flex-wrap items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[var(--wine)]">
                      <span>{gate.label}</span>
                      <Badge variant={gate.status === 'approved' ? 'default' : 'secondary'}>
                        {gate.status === 'approved' ? 'Confirmed' : 'Pending'}
                      </Badge>
                    </dt>
                    <dd className="text-xs sm:text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {gate.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
