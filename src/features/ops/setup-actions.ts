'use server';

import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import type { City } from '@/lib/api/types';
import { TIMEZONE, asCity, startOfDay } from '@/lib/dates';
import { attempt, checked, optional, text, type FormState } from '@/lib/form';
import { parseMoney } from '@/lib/money';

/** "12.5" percent as 1250. */
const toBps = (value: string) => Math.round(Number(value || 0) * 100);
const minor = (form: FormData, name: string) => parseMoney(text(form, name) || '0');

async function save(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  page: string,
  body?: unknown,
): Promise<FormState> {
  return attempt(async () => {
    await send(method, path, body);
    revalidatePath(page);
  });
}

export async function createRateCard(_: FormState, form: FormData): Promise<FormState> {
  const amounts = {
    base_minor: minor(form, 'base'),
    per_km_minor: minor(form, 'per_km'),
    minimum_minor: minor(form, 'minimum'),
  };
  const wrong = Object.entries(amounts).filter(([, value]) => value === null);
  if (wrong.length) {
    return { errors: Object.fromEntries(wrong.map(([name]) => [name, 'Enter an amount'])) };
  }
  const city = asCity(text(form, 'city'));
  const day = optional(form, 'valid_from');
  return save('POST', '/v2/ops/rate-cards', '/ops/pricing', {
    city,
    name: text(form, 'name'),
    service: text(form, 'service'),
    ...amounts,
    included_km: Number(text(form, 'included_km') || 0),
    size_multipliers: {
      small: Number(text(form, 'small')),
      medium: Number(text(form, 'medium')),
      large: Number(text(form, 'large')),
    },
    valid_from: day && startOfDay(day, TIMEZONE[city]),
  });
}

export async function switchSurcharge(id: string, active: boolean) {
  return save('PATCH', `/v2/ops/surcharges/${id}`, '/ops/pricing', { is_active: active });
}

export async function createPromotion(_: FormState, form: FormData): Promise<FormState> {
  const amount = minor(form, 'amount');
  const cap = optional(form, 'max_discount') ? minor(form, 'max_discount') : null;
  if (amount === null) return { errors: { amount_minor: 'Enter an amount' } };
  const city = optional(form, 'city') as City | undefined;
  const zone = TIMEZONE[city ?? 'lagos'];
  const ends = optional(form, 'ends_on');
  return save('POST', '/v2/ops/promotions', '/ops/promotions', {
    code: text(form, 'code'),
    description: text(form, 'description'),
    city: city ?? null,
    percent_bps: toBps(text(form, 'percent')),
    amount_minor: amount,
    max_discount_minor: cap,
    max_redemptions: Number(text(form, 'max_redemptions')) || null,
    per_merchant_limit: Number(text(form, 'per_merchant_limit')) || 1,
    first_order_only: checked(form, 'first_order_only'),
    ends_at: ends ? startOfDay(ends, zone) : null,
  });
}

export async function switchPromotion(id: string, active: boolean) {
  return save('PATCH', `/v2/ops/promotions/${id}`, '/ops/promotions', { is_active: active });
}

export async function addHoliday(city: City, _: FormState, form: FormData) {
  return save('PUT', '/v2/ops/holidays', '/ops/calendar', {
    city,
    day: text(form, 'day'),
    name: text(form, 'name'),
  });
}

export async function removeHoliday(city: City, day: string) {
  return save('DELETE', `/v2/ops/holidays/${city}/${day}`, '/ops/calendar');
}

export async function setWindow(
  key: { city: City; service: string; weekday: number },
  _: FormState,
  form: FormData,
) {
  return save('PUT', '/v2/ops/service-windows', '/ops/calendar', {
    ...key,
    opens_at: text(form, 'opens_at'),
    closes_at: text(form, 'closes_at'),
    cutoff_at: optional(form, 'cutoff_at') ?? null,
    capacity: optional(form, 'capacity') ? Number(text(form, 'capacity')) : null,
  });
}

export async function setFlag(key: string, _: FormState, form: FormData) {
  return save('PATCH', `/v2/ops/flags/${key}`, '/ops/flags', {
    enabled: checked(form, 'enabled'),
    rollout_bps: toBps(text(form, 'rollout')),
    cities: form.getAll('cities'),
  });
}
