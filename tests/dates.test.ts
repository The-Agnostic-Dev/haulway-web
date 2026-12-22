import { describe, expect, it } from 'vitest';
import {
  TIMEZONE,
  addDays,
  asCity,
  clockTime,
  localDay,
  plainDay,
  relative,
  startOfDay,
} from '@/lib/dates';

describe('dates', () => {
  it('shows the time of the city', () => {
    const at = '2026-12-22T22:30:00Z';
    expect(clockTime(at, TIMEZONE.accra)).toBe('22:30');
    expect(clockTime(at, TIMEZONE.lagos)).toBe('23:30');
    expect(clockTime(at, TIMEZONE.nairobi)).toBe('01:30');
  });

  it('knows that a day starts earlier in Nairobi', () => {
    expect(localDay('2026-12-22T22:30:00Z', TIMEZONE.nairobi)).toBe('2026-12-23');
    expect(localDay('2026-12-22T22:30:00Z', TIMEZONE.accra)).toBe('2026-12-22');
  });

  it.each([
    ['accra', '2026-12-22T00:00:00.000Z'],
    ['lagos', '2026-12-21T23:00:00.000Z'],
    ['nairobi', '2026-12-21T21:00:00.000Z'],
  ] as const)('finds the start of a day in %s', (city, start) =>
    expect(startOfDay('2026-12-22', TIMEZONE[city])).toBe(start),
  );

  it('counts days over months and leap years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('does not shift a calendar day', () => {
    expect(plainDay('2026-12-24')).toBe('24 December 2026');
  });

  it('says how long ago', () => {
    const now = new Date('2026-12-22T12:00:00Z');
    expect(relative('2026-12-22T11:58:00Z', now)).toBe('2 minutes ago');
    expect(relative('2026-12-22T09:00:00Z', now)).toBe('3 hours ago');
    expect(relative('2026-12-21T12:00:00Z', now)).toBe('yesterday');
  });

  it('falls back to a city we have', () => {
    expect(asCity('accra')).toBe('accra');
    expect(asCity('paris')).toBe('lagos');
  });
});
