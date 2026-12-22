import type { City, OrderStatus } from '@/lib/api/types';
import { TIMEZONE, addDays, startOfDay } from '@/lib/dates';
import { ORDER_GROUPS } from '@/lib/labels';
import type { SearchParams } from '@/lib/url';

export const groupOf = (params: SearchParams) =>
  ORDER_GROUPS.find((g) => g.key === params.show) ?? ORDER_GROUPS[0]!;

/** The filters of the page as the API wants them. "To" includes that whole day. */
export function orderQuery(params: SearchParams, city: City) {
  const zone = TIMEZONE[city];
  return {
    status: groupOf(params).statuses.join(','),
    q: params.q,
    store_id: params.store,
    service: params.service,
    from: params.from && startOfDay(params.from, zone),
    to: params.to && startOfDay(addDays(params.to, 1), zone),
    late: params.late ? true : undefined,
    cursor: params.cursor,
    limit: 25,
  };
}

/** Numbers for the tabs. */
export function countGroups(counts: Partial<Record<OrderStatus, number>>): Record<string, number> {
  const all = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return Object.fromEntries(
    ORDER_GROUPS.map((g) => [
      g.key,
      g.statuses.length ? g.statuses.reduce((sum, s) => sum + (counts[s] ?? 0), 0) : all,
    ]),
  );
}
