import { describe, expect, it } from 'vitest';
import {
  areaFor,
  checkDraft,
  orderBody,
  pointOf,
  priceKey,
  quoteBody,
  repeatDraft,
  slotLabel,
  slotsByDay,
  type Area,
  type Draft,
  type RepeatableOrder,
} from '@/features/orders/booking';
import { TIMEZONE, clockTime } from '@/lib/dates';

const areas: Area[] = [
  {
    id: 'yaba',
    name: 'Yaba',
    point: { lat: 6.51, lng: 3.37 },
    polygon: [
      [6.5, 3.36],
      [6.5, 3.38],
      [6.52, 3.38],
      [6.52, 3.36],
    ],
  },
];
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

const repeatable: RepeatableOrder = {
  service: 'scheduled',
  recipient: { name: 'Ngozi Eze', phone: '0805 555 0199' },
  dropoff: {
    address: '8 Bawodike Street',
    lat: 6.515,
    lng: 3.375,
    note: 'Call at the gate',
  },
  package: { size: 'medium', note: 'Books', declared_value_minor: 450000 },
  cod_minor: 2500000,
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

  it('repeats an old delivery at the current price', () => {
    const base: Draft = {
      ...draft,
      service: 'same_day',
      scheduled_for: '2026-12-23T09:00:00Z',
      cod: '',
      promo_code: 'OLD25',
      merchant_reference: 'INV-9',
    };
    const repeat = repeatDraft(repeatable, base, areas);
    expect(repeat).toMatchObject({
      recipient_name: 'Ngozi Eze',
      recipient_phone: '0805 555 0199',
      address: '8 Bawodike Street',
      area: 'yaba',
      pin: '6.515, 3.375',
      note: 'Call at the gate',
      package_size: 'medium',
      package_note: 'Books',
      cod: '25000',
      service: 'standard',
      scheduled_for: '',
      promo_code: 'OLD25',
      merchant_reference: 'INV-9',
    });
    expect(checkDraft(repeat, areas)).toEqual({});
    expect(pointOf(repeat, areas)).toEqual({ lat: 6.515, lng: 3.375 });
    expect(priceKey(repeat, areas)).not.toBe(priceKey(base, areas));
  });

  it('finds an area only around its polygon', () => {
    expect(areaFor({ lat: 6.51, lng: 3.37 }, areas)?.id).toBe('yaba');
    expect(areaFor({ lat: 6.54, lng: 3.37 }, areas)).toBeUndefined();
  });

  it('needs a new price only when the price can change', () => {
    const key = priceKey(draft, areas);
    expect(priceKey({ ...draft, note: 'Ring twice' }, areas)).toBe(key);
    expect(priceKey({ ...draft, package_size: 'large' }, areas)).not.toBe(key);
    expect(priceKey({ ...draft, cod: '' }, areas)).not.toBe(key);
  });

  it('prices again when the promo code changes', () => {
    const key = priceKey(draft, areas);
    expect(priceKey({ ...draft, promo_code: 'SAVE10' }, areas)).not.toBe(key);
    expect(priceKey({ ...draft, promo_code: '  SAVE10  ' }, areas)).toBe(
      priceKey({ ...draft, promo_code: 'SAVE10' }, areas),
    );
    expect(priceKey({ ...draft, promo_code: '   ' }, areas)).toBe(key);
  });

  it('sends the promo code with the quote', () => {
    const body = quoteBody({ ...draft, promo_code: '  SAVE10  ' }, areas[0]!.point);
    expect(body.promo_code).toBe('SAVE10');
    expect(quoteBody(draft, areas[0]!.point).promo_code).toBeUndefined();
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

  it('shows the booked pickup window on the city clock it was chosen in', () => {
    const slot = {
      day: '2026-12-23',
      starts_at: '2026-12-23T09:00:00Z',
      ends_at: '2026-12-23T11:00:00Z',
    };
    const nairobi = slotLabel(slot, 'nairobi');
    expect(nairobi).toBe(
      `${clockTime(slot.starts_at, TIMEZONE.nairobi)} to ${clockTime(slot.ends_at, TIMEZONE.nairobi)}`,
    );
    expect(nairobi).toBe('12:00 to 14:00');
    expect(slotLabel(slot, 'lagos')).toBe('10:00 to 12:00');

    const chosen = {
      day: '2026-12-23',
      starts_at: '2026-12-23T07:00:00Z',
      ends_at: '2026-12-23T09:00:00Z',
    };
    const shown = slotLabel(chosen, 'nairobi');
    const dispatcherStart = clockTime(chosen.starts_at, TIMEZONE.nairobi);
    const riderStart = shown.slice(0, shown.indexOf(' to '));
    expect(riderStart).toBe(dispatcherStart);
    expect(shown).toBe(
      `${clockTime(chosen.starts_at, TIMEZONE.nairobi)} to ${clockTime(chosen.ends_at, TIMEZONE.nairobi)}`,
    );
    expect(shown).toBe('10:00 to 12:00');

    const booked = { ...draft, service: 'scheduled' as const, scheduled_for: chosen.starts_at };
    expect(quoteBody(booked, areas[0]!.point).scheduled_for).toBe(chosen.starts_at);
    expect(orderBody(booked, areas[0]!.point, 'quo_1').scheduled_for).toBe(chosen.starts_at);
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
