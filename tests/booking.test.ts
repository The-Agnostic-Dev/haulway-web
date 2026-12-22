import { describe, expect, it } from 'vitest';
import {
  checkDraft,
  draftFromOrder,
  orderBody,
  pointOf,
  priceKey,
  slotsByDay,
  type Area,
  type Draft,
} from '@/features/orders/booking';
import type { OrderDetail, Store } from '@/lib/api/types';

const areas: Area[] = [
  {
    id: 'yaba',
    name: 'Yaba',
    point: { lat: 6.51, lng: 3.37 },
    polygon: [
      [6.5, 3.36],
      [6.52, 3.36],
      [6.52, 3.38],
      [6.5, 3.38],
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

const oldOrder = {
  id: 'ord_old',
  status: 'delivered',
  store_id: 'sto_1',
  service: 'scheduled',
  scheduled_for: '2026-12-23T08:00:00Z',
  recipient: { name: 'Ada Obi', phone: '0803 123 4567' },
  dropoff: { address: '12 Herbert Macaulay Way', lat: 6.51, lng: 3.37, note: 'Ring twice' },
  package: { size: 'large', note: 'Books', declared_value_minor: 2_500_050 },
  cod_minor: 1_500_000,
  payment_method: 'wallet',
  merchant_reference: 'A-17',
} as unknown as OrderDetail;

const stores = [
  { id: 'sto_2', is_default: false },
  { id: 'sto_1', is_default: false },
] as unknown as Store[];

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

  it('fills a new booking from an old delivery', () => {
    const seeded = draftFromOrder(oldOrder, areas, stores);
    expect(seeded).toMatchObject({
      store_id: 'sto_1',
      service: 'scheduled',
      recipient_name: 'Ada Obi',
      recipient_phone: '0803 123 4567',
      address: '12 Herbert Macaulay Way',
      area: 'yaba',
      pin: '6.51, 3.37',
      note: 'Ring twice',
      package_size: 'large',
      declared_value: '25000.50',
      cod: '15000',
    });
    expect(seeded.scheduled_for).toBe('');
    expect(seeded).not.toHaveProperty('fee_minor');
  });

  it('leaves the area empty when the old dropoff is outside every area', () => {
    const seeded = draftFromOrder(
      { ...oldOrder, dropoff: { ...oldOrder.dropoff, lat: 0, lng: 0 } },
      areas,
      [{ id: 'sto_9', is_default: true } as unknown as Store],
    );
    expect(seeded.area).toBe('');
    expect(seeded.store_id).toBe('sto_9');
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
