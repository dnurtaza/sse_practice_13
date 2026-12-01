import { describe, expect, it } from 'vitest';
import { checkContract } from '@/contract/checkContract';
import { CONTRACT_NOW_MINUTES, CONTRACT_ROOM } from '@/contract/fixture';
import { sampleRooms } from '@/sampleData';

/**
 * Practice #13 — Issue #2: regression test for the 121-minute validation feedback (Issue #1).
 * Room Allen Hall 101 (fictional), existing booking b1 10:00–11:00, reference time 09:00.
 */
const run = (startTime: string, durationMinutes: string | number, blocked = false) =>
  checkContract({ startTime, durationMinutes, blocked }, CONTRACT_ROOM, CONTRACT_NOW_MINUTES);

describe('Issue #1/#2: feedback for duration > 120 minutes (AC2, AC6)', () => {
  it('P13-01 duration 121 is rejected as TOO_LONG by validation', () => {
    const r = run('11:30', 121);
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('TOO_LONG');
    expect(r.validationError).toBe(true);
  });

  it('P13-02 message states the entered value, the limit and the excess', () => {
    const { message } = run('11:30', 121);
    expect(message).toContain('121 minutes');
    expect(message).toContain('120-minute');
    expect(message).toContain('1 minute over');
  });

  it('P13-03 message tells the user how to fix the input', () => {
    expect(run('11:30', 121).message).toContain('Enter a duration from 1 to 120 minutes');
  });

  it('P13-04 excess is pluralised correctly for larger values', () => {
    expect(run('11:30', 180).message).toContain('60 minutes over');
  });

  it('P13-05 message is plain, short text (no trace, no markup)', () => {
    const { message } = run('11:30', 121);
    expect(message.length).toBeLessThanOrEqual(140);
    expect(message).not.toMatch(/error|exception|undefined|NaN|<|>/i);
  });

  it('P13-06 string form value "121" gives the same result as number 121', () => {
    expect(run('11:30', '121')).toEqual(run('11:30', 121));
  });
});

describe('PR #3 review: readable feedback for very large values (AC6)', () => {
  it('P13-14 huge value is not shown in exponent notation', () => {
    const r = run('11:30', '999999999999999999999');
    expect(r.reasonCode).toBe('TOO_LONG');
    expect(r.message).not.toMatch(/e\+|Infinity/);
    expect(r.message).toContain('more than 9999 minutes');
    expect(r.message).toContain('Enter a duration from 1 to 120 minutes');
  });

  it('P13-15 values up to 9999 are echoed exactly; 10000 is capped', () => {
    expect(run('11:30', 9999).message).toContain('9999 minutes is 9879 minutes over');
    expect(run('11:30', 10000).message).toContain('more than 9999 minutes');
    expect(run('11:30', 10000).message).not.toContain('10000');
  });
});

describe('Issue #2: unchanged decisions around the change (AC2–AC5)', () => {
  it('P13-07 duration 0 keeps INVALID_DURATION and its original message', () => {
    const r = run('11:30', 0);
    expect(r.reasonCode).toBe('INVALID_DURATION');
    expect(r.message).toBe('Duration must be a whole number of minutes greater than 0.');
  });

  it('P13-08 duration 120 (upper boundary) remains AVAILABLE', () => {
    const r = run('11:30', 120);
    expect(r.available).toBe(true);
    expect(r.reasonCode).toBe('AVAILABLE');
  });

  it('P13-09 overlap (10:30, 60) remains OVERLAP', () => {
    expect(run('10:30', 60).reasonCode).toBe('OVERLAP');
  });

  it('P13-10 blocked room remains BLOCKED', () => {
    expect(run('11:30', 60, true).reasonCode).toBe('BLOCKED');
  });

  it('P13-11 adjacent interval (11:00, 60) remains AVAILABLE', () => {
    expect(run('11:00', 60).reasonCode).toBe('AVAILABLE');
  });

  it('P13-12 TOO_LONG is still checked before PAST_TIME (evaluation order)', () => {
    expect(run('08:00', 121).reasonCode).toBe('TOO_LONG');
  });

  it('P13-13 existing bookings are unchanged after all checks', () => {
    const before = JSON.stringify(sampleRooms);
    for (const d of [0, 120, 121, 180]) run('11:30', d);
    run('10:30', 60);
    run('11:30', 60, true);
    run('11:00', 60);
    expect(JSON.stringify(sampleRooms)).toBe(before);
    expect(CONTRACT_ROOM.blocked).toBe(false);
    expect(CONTRACT_ROOM.bookings).toEqual([
      { id: 'b1', roomId: 'r1', start: 600, end: 660, bookedBy: 'Prof. Chen', purpose: 'CS101 Lecture' },
    ]);
  });
});
