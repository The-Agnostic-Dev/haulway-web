import { describe, expect, it } from 'vitest';
import { ridersOnTrip } from '../src/features/ops/on-trip';
import type { Board, BoardRider } from '../src/lib/api/ops-types';

const rider = (id: string, activeOrders: number): BoardRider => ({
  id,
  name: id,
  vehicle_type: 'bike',
  rating: 5,
  lat: null,
  lng: null,
  recorded_at: null,
  is_fresh: false,
  active_orders: activeOrders,
});

const board = (riders: BoardRider[]): Board => ({ orders: [], riders });

describe('ridersOnTrip', () => {
  it('counts riders with active orders, not orders', () => {
    const riders = [rider('a', 1), rider('b', 2), rider('c', 1), rider('d', 0)];

    expect(ridersOnTrip(board(riders), 14)).toBe(3);
  });

  it('never exceeds the number of online riders', () => {
    const riders = [rider('a', 1), rider('b', 1), rider('c', 1)];

    expect(ridersOnTrip(board(riders), 2)).toBe(2);
  });
});
