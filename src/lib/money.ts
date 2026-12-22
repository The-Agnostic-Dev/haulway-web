import type { Currency } from './api/types';

/** Amounts are whole numbers of the smallest unit: kobo, pesewa, cent. */
const SYMBOL: Record<Currency, string> = { NGN: '₦', GHS: 'GH₵', KES: 'KSh ' };

export function money(minor: number, currency: Currency): string {
  const sign = minor < 0 ? '-' : '';
  const whole = Math.floor(Math.abs(minor) / 100).toLocaleString('en-GB');
  const part = String(Math.abs(minor) % 100).padStart(2, '0');
  return `${sign}${SYMBOL[currency]}${whole}${part === '00' ? '' : `.${part}`}`;
}

/** For tight places such as charts: ₦1.2m, ₦340k. */
export function shortMoney(minor: number, currency: Currency): string {
  const major = Math.abs(minor) / 100;
  const sign = minor < 0 ? '-' : '';
  const text =
    major >= 999_500
      ? `${trim(major / 1_000_000)}m`
      : major >= 1_000
        ? `${trim(major / 1_000)}k`
        : String(Math.round(major));
  return `${sign}${SYMBOL[currency]}${text}`;
}

const trim = (value: number) => value.toFixed(value < 10 ? 1 : 0).replace(/\.0$/, '');

/** Reads what people type: "1,500", "1500.5", "₦2 000". Null when it is not an amount. */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/[₦\s,]|GH₵|KSh/gi, '');
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(clean);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

export const toInput = (minor: number) =>
  minor % 100 === 0 ? String(minor / 100) : (minor / 100).toFixed(2);

export const percent = (rate: number | null) =>
  rate === null ? 'n/a' : `${Math.round(rate * 100)}%`;

export const fromBps = (bps: number) => `${bps / 100}%`;
