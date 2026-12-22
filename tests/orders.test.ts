import { describe, expect, it } from 'vitest';
import { countGroups, orderQuery } from '@/features/orders/query';
import { eventDetails, eventTitle } from '@/features/orders/timeline';
import type { OrderEvent, OrderStatus } from '@/lib/api/types';
import { ORDER_GROUPS, ORDER_STATUS } from '@/lib/labels';

const event = (values: Partial<OrderEvent>): OrderEvent => ({
  id: 1,
  type: 'order.updated',
  from: null,
  to: null,
  actor: 'merchant',
  data: {},
  at: '2026-12-22T10:00:00Z',
  ...values,
});

describe('list of deliveries', () => {
  it('puts every status except quotes in one tab', () => {
    const grouped = ORDER_GROUPS.flatMap((g) => g.statuses);
    const all = (Object.keys(ORDER_STATUS) as OrderStatus[]).filter((s) => s !== 'quoted');
    expect(grouped.toSorted()).toEqual(all.toSorted());
  });

  it('counts per tab', () => {
    const counts = countGroups({ confirmed: 2, searching: 1, delivered: 5, cancelled: 1 });
    expect(counts).toMatchObject({ all: 9, waiting: 3, moving: 0, delivered: 5, ended: 1 });
  });

  it('includes the whole last day, in the time of the city', () => {
    const query = orderQuery({ from: '2026-12-01', to: '2026-12-02' }, 'lagos');
    expect(query.from).toBe('2026-11-30T23:00:00.000Z');
    expect(query.to).toBe('2026-12-02T23:00:00.000Z');
  });
});

describe('timeline', () => {
  it('uses the status when it changed', () => {
    expect(eventTitle(event({ from: 'searching', to: 'assigned' }))).toBe('Rider on the way');
    expect(eventTitle(event({ type: 'details_changed' }))).toBe('Details changed');
  });

  it('shows only details that mean something', () => {
    const data = { reason: 'Nobody home', fee_minor: 0, waiting_minor: 50_000, internal: 'x' };
    expect(eventDetails(event({ data }), 'NGN')).toEqual(['Nobody home', 'Waiting time ₦500']);
  });
});
