import type { Surcharge } from '@/lib/api/ops-types';
import type { Currency } from '@/lib/api/types';
import { fromBps, money } from '@/lib/money';

/** Weekday 0 is Sunday, as in the API. */
export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Minutes after midnight as a clock time. */
export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function surchargeAmount(s: Surcharge, currency: Currency): string {
  const parts = [];
  if (s.amount_minor) parts.push(money(s.amount_minor, currency));
  if (s.percent_bps) parts.push(fromBps(s.percent_bps));
  return parts.join(' and ');
}

export function surchargeRule(rule: Surcharge['rule'], zones: Map<string, string>): string {
  const parts: string[] = [];
  if (rule.weekdays?.length) parts.push(rule.weekdays.map((d) => WEEKDAYS[d]).join(', '));
  if (rule.from !== undefined && rule.to !== undefined) {
    parts.push(`${clock(rule.from)} to ${clock(rule.to)}`);
  }
  if (rule.zones?.length) parts.push(rule.zones.map((z) => zones.get(z) ?? z).join(', '));
  return parts.join('; ') || 'Always';
}
