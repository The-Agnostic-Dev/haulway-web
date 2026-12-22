import { describe, expect, it } from 'vitest';
import {
  checkDraft,
  orderBody,
  pointOf,
  priceKey,
  slotsByDay,
  type Area,
  type Draft,
} from '@/features/orders/booking';

const areas: Area[] = [{ id: 'yaba', name: 'Yaba', point: { lat: 6.51, lng: 3.37 } }];
const draft: Draft = {
  store_id: 'sto_1',
  service: 'standard',
  scheduled_for: '',
  recipient_name: ' Ada Obi ',
  recipient_phone: '0803 123 4567',
  address: '12 Herbert Macaulay Way',
  area: 'yaba',
  pin: '',
  note: '',
  package_size: 'small',
  package_note: '',
  declared_value: '',
  cod: '15,000',
  payment_method: 'wallet',
  promo_code: '',
  merchant_reference: '',
};

describe('booking form', () => {
  it('accepts a complete draft', () => expect(checkDraft(draft, areas)).toEqual({}));

  it('names what is missing', () => {
    const errors = checkDraft(
      { ...draft, recipient_name: '', recipient_phone: '12', address: '', area: '', cod: 'x' },
      areas,
    );
    expect(Object.keys(errors).sort()).toEqual([
      'address',
      'area',
      'cod',
      'recipient_name',
      'recipient_phone',
    ]);
  });

  it('needs a time for a scheduled pickup', () => {
    expect(checkDraft({ ...draft, service: 'scheduled' }, areas)).toHaveProperty('scheduled_for');
  });

  it('prefers the pin over the area', () => {
    expect(pointOf({ ...draft, pin: '6.6, 3.35' }, areas)).toEqual({ lat: 6.6, lng: 3.35 });
    expect(pointOf(draft, areas)).toEqual(areas[0]!.point);
    expect(checkDraft({ ...draft, pin: 'near the bank' }, areas)).toHaveProperty('pin');
  });

  it('needs a new price only when the price can change', () => {
    const key = priceKey(draft, areas);
    expect(priceKey({ ...draft, note: 'Ring twice' }, areas)).toBe(key);
    expect(priceKey({ ...draft, package_size: 'large' }, areas)).not.toBe(key);
    expect(priceKey({ ...draft, cod: '' }, areas)).not.toBe(key);
  });

  it('sends amounts in kobo and leaves out what is empty', () => {
    const body = orderBody(draft, areas[0]!.point, 'quo_1');
    expect(body).toMatchObject({
      quote_id: 'quo_1',
      cod_minor: 1_500_000,
      declared_value_minor: 0,
      merchant_reference: null,
      recipient: { name: 'Ada Obi' },
    });
    expect(body.scheduled_for).toBeUndefined();
  });

  it('groups pickup times by day', () => {
    const slot = (day: string, hour: string) => ({
      day,
      starts_at: `${day}T${hour}:00:00Z`,
      ends_at: `${day}T${hour}:59:00Z`,
    });
    const days = slotsByDay([
      slot('2026-12-23', '08'),
      slot('2026-12-23', '09'),
      slot('2026-12-24', '08'),
    ]);
    expect([...days].map(([day, slots]) => [day, slots.length])).toEqual([
      ['2026-12-23', 2],
      ['2026-12-24', 1],
    ]);
  });
});
