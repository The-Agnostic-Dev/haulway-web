import type { Board } from '@/lib/api/ops-types';

export function ridersOnTrip(board: Board, ridersOnline: number): number {
  const busy = board.riders.filter((rider) => rider.active_orders > 0).length;
  return Math.min(busy, ridersOnline);
}
