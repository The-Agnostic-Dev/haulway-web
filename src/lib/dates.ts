import type { City, Currency } from './api/types';

export const TIMEZONE: Record<City, string> = {
  lagos: 'Africa/Lagos',
  accra: 'Africa/Accra',
  nairobi: 'Africa/Nairobi',
};
export const CITY_NAME: Record<City, string> = {
  lagos: 'Lagos',
  accra: 'Accra',
  nairobi: 'Nairobi',
};
export const CITIES = Object.keys(TIMEZONE) as City[];
export const CITY_CURRENCY: Record<City, Currency> = {
  lagos: 'NGN',
  accra: 'GHS',
  nairobi: 'KES',
};

/** Where only the currency is known. There is one city per currency. */
export const ZONE_OF: Record<Currency, string> = {
  NGN: TIMEZONE.lagos,
  GHS: TIMEZONE.accra,
  KES: TIMEZONE.nairobi,
};

export const asCity = (value: string | undefined, fallback: City = 'lagos'): City =>
  CITIES.includes(value as City) ? (value as City) : fallback;

const format = (options: Intl.DateTimeFormatOptions) => (at: string | Date, zone: string) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: zone }).format(new Date(at));

export const clockTime = format({ hour: '2-digit', minute: '2-digit' });
export const dayAndTime = format({
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
export const shortDay = format({ weekday: 'short', day: 'numeric', month: 'short' });
export const fullDay = format({ day: 'numeric', month: 'long', year: 'numeric' });

/** A calendar day such as "2026-12-24" has no time zone. Do not shift it. */
export const plainDay = (day: string) => fullDay(`${day}T12:00:00Z`, 'UTC');
export const plainShortDay = (day: string) => shortDay(`${day}T12:00:00Z`, 'UTC');

/** The local calendar day, as "2026-12-24". */
export function localDay(at: string | Date, zone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(new Date(at));
}

export function addDays(day: string, count: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** The moment a local day starts, for filters that the API takes as times. */
export function startOfDay(day: string, zone: string): string {
  const guess = new Date(`${day}T00:00:00Z`);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(guess);
  const value = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  // All our cities are at or ahead of UTC.
  return new Date(guess.getTime() - (value('hour') * 60 + value('minute')) * 60_000).toISOString();
}

export function relative(at: string, now: Date = new Date()): string {
  const minutes = Math.round((new Date(at).getTime() - now.getTime()) / 60_000);
  const words = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });
  if (Math.abs(minutes) < 60) return words.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return words.format(hours, 'hour');
  return words.format(Math.round(hours / 24), 'day');
}
