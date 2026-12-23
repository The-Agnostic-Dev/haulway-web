import type { City, OrderDetail, PackageSize, Service, Slot } from '@/lib/api/types';
import { TIMEZONE, clockTime } from '@/lib/dates';
import { inside, parsePoint, type Point } from '@/lib/geo';
import { parseMoney, toInput } from '@/lib/money';

/** What the booking form holds. Text stays text until it is sent. */
export interface Draft {
  store_id: string;
  service: Service;
  scheduled_for: string;
  recipient_name: string;
  recipient_phone: string;
  address: string;
  area: string;
  pin: string;
  note: string;
  package_size: PackageSize;
  package_note: string;
  declared_value: string;
  cod: string;
  payment_method: 'wallet' | 'card' | 'invoice';
  promo_code: string;
  merchant_reference: string;
}

export interface Area {
  id: string;
  name: string;
  point: Point;
  polygon: [number, number][];
}

export function areaFor(point: Point, areas: Area[]): Area | undefined {
  return areas.find((area) => inside(point, area.polygon));
}

export type DraftErrors = Partial<Record<keyof Draft, string>>;

/** A pin from a map wins over the middle of the area. */
export function pointOf(draft: Draft, areas: Area[]): Point | null {
  if (draft.pin.trim()) return parsePoint(draft.pin);
  return areas.find((a) => a.id === draft.area)?.point ?? null;
}

export type RepeatableOrder = Pick<
  OrderDetail,
  'service' | 'recipient' | 'dropoff' | 'package' | 'cod_minor'
>;

export function repeatDraft(order: RepeatableOrder, base: Draft, areas: Area[]): Draft {
  return {
    ...base,
    service: order.service === 'scheduled' ? 'standard' : order.service,
    scheduled_for: '',
    recipient_name: order.recipient.name,
    recipient_phone: order.recipient.phone,
    address: order.dropoff.address,
    area: areaFor(order.dropoff, areas)?.id ?? '',
    pin: `${order.dropoff.lat}, ${order.dropoff.lng}`,
    note: order.dropoff.note ?? '',
    package_size: order.package.size,
    package_note: order.package.note ?? '',
    cod: order.cod_minor === 0 ? '' : toInput(order.cod_minor),
  };
}

export function checkDraft(draft: Draft, areas: Area[]): DraftErrors {
  const errors: DraftErrors = {};
  if (draft.recipient_name.trim().length < 2) errors.recipient_name = 'Enter a name';
  if (draft.recipient_phone.replace(/\D/g, '').length < 7) {
    errors.recipient_phone = 'Enter a phone number';
  }
  if (draft.address.trim().length < 5) errors.address = 'Enter the street and house number';
  if (draft.pin.trim() && !parsePoint(draft.pin)) {
    errors.pin = 'Paste it like this: 6.5095, 3.3711';
  } else if (!pointOf(draft, areas)) {
    errors.area = 'Choose an area';
  }
  if (draft.cod.trim() && parseMoney(draft.cod) === null) errors.cod = 'Enter an amount';
  if (draft.declared_value.trim() && parseMoney(draft.declared_value) === null) {
    errors.declared_value = 'Enter an amount';
  }
  if (draft.service === 'scheduled' && !draft.scheduled_for) errors.scheduled_for = 'Choose a time';
  return errors;
}

/** The part of a booking that decides the price. */
export const quoteBody = (draft: Draft, point: Point) => ({
  store_id: draft.store_id,
  service: draft.service,
  package_size: draft.package_size,
  cod_minor: parseMoney(draft.cod || '0') ?? 0,
  promo_code: draft.promo_code.trim() || undefined,
  scheduled_for: draft.service === 'scheduled' ? draft.scheduled_for : undefined,
  dropoff: point,
});

export const orderBody = (draft: Draft, point: Point, quoteId: string) => ({
  ...quoteBody(draft, point),
  quote_id: quoteId,
  recipient: { name: draft.recipient_name.trim(), phone: draft.recipient_phone.trim() },
  dropoff: { ...point, address: draft.address.trim(), note: draft.note.trim() || null },
  package_note: draft.package_note.trim() || null,
  declared_value_minor: parseMoney(draft.declared_value || '0') ?? 0,
  payment_method: draft.payment_method,
  merchant_reference: draft.merchant_reference.trim() || null,
});

/** A new quote is only needed when one of these has changed. */
export const priceKey = (draft: Draft, areas: Area[]) => {
  const point = pointOf(draft, areas);
  if (!point) return '';
  const { store_id, service, package_size, cod_minor, promo_code, scheduled_for } =
    quoteBody(draft, point);
  return JSON.stringify([
    store_id,
    service,
    package_size,
    cod_minor,
    promo_code,
    scheduled_for,
    point,
  ]);
};

export function slotsByDay(slots: Slot[]): Map<string, Slot[]> {
  const days = new Map<string, Slot[]>();
  for (const slot of slots) days.set(slot.day, [...(days.get(slot.day) ?? []), slot]);
  return days;
}

/** The pickup window as the shop's own clock reads it. */
export const slotLabel = (slot: Slot, city: City) =>
  `${clockTime(slot.starts_at, TIMEZONE[city])} to ${clockTime(slot.ends_at, TIMEZONE[city])}`;
