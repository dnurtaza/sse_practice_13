import { MAX_BOOKING_DURATION_MINUTES } from '@/booking';
import { MINUTES_PER_DAY, minutesToTimeString } from '@/utils/time';
import type { ContractReasonCode, ContractRequest } from './types';

export type ValidationOutcome =
  | { ok: true; start: number; end: number; duration: number }
  | { ok: false; reasonCode: ContractReasonCode; message: string };

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

const minutes = (n: number) => `${n} minute${n === 1 ? '' : 's'}`;

/** Largest value echoed verbatim; above it the message avoids exponent notation (PR #3 review). */
const ECHO_LIMIT_MINUTES = 9999;

/**
 * Practice #13, Issue #1: AC6 feedback for duration > limit.
 * States the entered value, the limit, the excess and the valid range.
 * Wording only; the TOO_LONG decision and evaluation order are unchanged.
 */
function tooLongMessage(duration: number): string {
  const max = MAX_BOOKING_DURATION_MINUTES;
  const fix = `Enter a duration from 1 to ${max} minutes.`;
  if (duration > ECHO_LIMIT_MINUTES) {
    return `Duration too long: more than ${ECHO_LIMIT_MINUTES} minutes exceeds the ${max}-minute limit. ${fix}`;
  }
  return `Duration too long: ${minutes(duration)} is ${minutes(duration - max)} over the ${max}-minute limit. ${fix}`;
}

/**
 * Input validation only (AC1, AC2, AC6). No booking data is read here.
 * Order of checks defines which message the user sees first.
 */
export function validateRequest(req: ContractRequest, nowMinutes: number): ValidationOutcome {
  const match = HHMM.exec(String(req.startTime ?? '').trim());
  if (!match) {
    return { ok: false, reasonCode: 'INVALID_START', message: 'Enter a start time in HH:MM format.' };
  }
  const start = Number(match[1]) * 60 + Number(match[2]);

  const rawDuration = String(req.durationMinutes ?? '').trim();
  const duration = rawDuration === '' ? NaN : Number(rawDuration);
  if (!Number.isInteger(duration) || duration <= 0) {
    return {
      ok: false,
      reasonCode: 'INVALID_DURATION',
      message: 'Duration must be a whole number of minutes greater than 0.',
    };
  }
  if (duration > MAX_BOOKING_DURATION_MINUTES) {
    return { ok: false, reasonCode: 'TOO_LONG', message: tooLongMessage(duration) };
  }
  if (start <= nowMinutes) {
    return {
      ok: false,
      reasonCode: 'PAST_TIME',
      message: `Start time must be in the future (after ${minutesToTimeString(nowMinutes)}).`,
    };
  }
  const end = start + duration;
  if (end > MINUTES_PER_DAY) {
    return {
      ok: false,
      reasonCode: 'OUT_OF_DAY',
      message: 'The booking must end by 24:00 on the same day.',
    };
  }
  return { ok: true, start, end, duration };
}
