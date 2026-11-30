import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkContract } from '@/contract/checkContract';
import { CONTRACT_NOW_MINUTES, CONTRACT_ROOM } from '@/contract/fixture';
import { runSharedTests } from '@/contract/runSharedTests';
import { checkAvailability } from '@/booking';
import { resultToReasonCode } from '@/explain/explainAvailability';

const base = CONTRACT_ROOM.bookings[0];
const withPurpose = (purpose: string) => [{ ...base, purpose }];

describe('Assignment #06 — R1: reason code derived from message prefix, not substring', () => {
  it('R1-a overlap with a booking whose purpose contains "blocked" is OVERLAP, not BLOCKED', () => {
    const r = checkContract({ startTime: '10:30', durationMinutes: 60, blocked: false }, CONTRACT_ROOM, CONTRACT_NOW_MINUTES, withPurpose('Room blocked for exam'));
    expect(r.reasonCode).toBe('OVERLAP');
    expect(r.message).toContain('overlaps with existing booking');
    expect(r.message).not.toContain('is blocked and cannot be booked');
  });

  it('R1-b engine mapping: purpose containing "duration" maps to OVERLAP, not TOO_LONG', () => {
    const res = checkAvailability(CONTRACT_ROOM, 630, 690, CONTRACT_NOW_MINUTES, withPurpose('Final exam, duration 3h'));
    expect(resultToReasonCode(res)).toBe('OVERLAP');
  });

  it('R1-c precedence preserved: blocked room that also overlaps is BLOCKED', () => {
    const r = checkContract({ startTime: '10:30', durationMinutes: 60, blocked: true }, CONTRACT_ROOM, CONTRACT_NOW_MINUTES);
    expect(r.reasonCode).toBe('BLOCKED');
  });

  it('R1-d every engine reason maps to its own code', () => {
    const room = { ...CONTRACT_ROOM, blocked: false };
    expect(resultToReasonCode(checkAvailability(room, 480, 500, CONTRACT_NOW_MINUTES, []))).toBe('PAST_TIME');
    expect(resultToReasonCode(checkAvailability(room, 700, 830, CONTRACT_NOW_MINUTES, []))).toBe('TOO_LONG');
    expect(resultToReasonCode(checkAvailability(room, 700, 690, CONTRACT_NOW_MINUTES, []))).toBe('INVALID_INTERVAL');
    expect(resultToReasonCode(checkAvailability({ ...room, blocked: true }, 700, 760, CONTRACT_NOW_MINUTES, []))).toBe('BLOCKED');
    expect(resultToReasonCode(checkAvailability(room, 630, 690, CONTRACT_NOW_MINUTES, room.bookings))).toBe('OVERLAP');
    expect(resultToReasonCode(checkAvailability(room, 700, 760, CONTRACT_NOW_MINUTES, []))).toBe('AVAILABLE');
  });

  it('R1-e shared contract T1–T8 unchanged after the fix', () => {
    expect(runSharedTests().every((row) => row.pass)).toBe(true);
  });
});

describe('Assignment #06 — R2: CI least privilege', () => {
  // comment lines are removed so that only effective YAML is checked
  const yml = readFileSync('.github/workflows/pages.yml', 'utf8').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
  const buildJob = yml.slice(yml.indexOf('  build:'), yml.indexOf('  deploy:'));
  const topLevel = yml.slice(0, yml.indexOf('jobs:'));

  it('R2-a workflow-level token is read-only', () => {
    expect(topLevel).toMatch(/permissions:\s*\n\s+contents: read/);
    expect(topLevel).not.toMatch(/pages: write|id-token: write/);
  });
  it('R2-b build job (runs npm ci) has no deploy or OIDC rights', () => {
    expect(buildJob).not.toMatch(/pages: write|id-token: write/);
  });
  it('R2-c deploy job keeps exactly the rights it needs', () => {
    const deployJob = yml.slice(yml.indexOf('  deploy:'));
    expect(deployJob).toMatch(/pages: write/);
    expect(deployJob).toMatch(/id-token: write/);
  });
});
