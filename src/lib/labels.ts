import type { OrderStatus, PayoutStatus, Service, TicketStatus } from './api/types';

export type Tone = 'neutral' | 'info' | 'good' | 'warn' | 'bad';
interface Label {
  text: string;
  tone: Tone;
}

export const ORDER_STATUS: Record<OrderStatus, Label> = {
  quoted: { text: 'Quote', tone: 'neutral' },
  pending_payment: { text: 'Waiting for payment', tone: 'warn' },
  confirmed: { text: 'Booked', tone: 'info' },
  searching: { text: 'Finding a rider', tone: 'info' },
  assigned: { text: 'Rider on the way', tone: 'info' },
  arrived_pickup: { text: 'Rider at the store', tone: 'info' },
  picked_up: { text: 'Picked up', tone: 'info' },
  in_transit: { text: 'On the way', tone: 'info' },
  arrived_dropoff: { text: 'At the door', tone: 'info' },
  delivered: { text: 'Delivered', tone: 'good' },
  failed_attempt: { text: 'Not handed over', tone: 'warn' },
  returning: { text: 'Coming back', tone: 'warn' },
  returned: { text: 'Returned', tone: 'bad' },
  cancelled: { text: 'Cancelled', tone: 'neutral' },
};

/** Tabs above the list of deliveries. */
export const ORDER_GROUPS: { key: string; text: string; statuses: OrderStatus[] }[] = [
  { key: 'all', text: 'All', statuses: [] },
  {
    key: 'waiting',
    text: 'Waiting',
    statuses: ['pending_payment', 'confirmed', 'searching'],
  },
  {
    key: 'moving',
    text: 'On the move',
    statuses: ['assigned', 'arrived_pickup', 'picked_up', 'in_transit', 'arrived_dropoff'],
  },
  { key: 'attention', text: 'Needs attention', statuses: ['failed_attempt', 'returning'] },
  { key: 'delivered', text: 'Delivered', statuses: ['delivered'] },
  { key: 'ended', text: 'Returned or cancelled', statuses: ['returned', 'cancelled'] },
];

export const CAN_CANCEL: OrderStatus[] = [
  'quoted',
  'pending_payment',
  'confirmed',
  'searching',
  'assigned',
  'arrived_pickup',
];

export const SERVICE: Record<Service, string> = {
  standard: 'Standard',
  same_day: 'Same day',
  scheduled: 'Scheduled',
};

export const PAYOUT_STATUS: Record<PayoutStatus, Label> = {
  pending: { text: 'Planned', tone: 'neutral' },
  processing: { text: 'Being sent', tone: 'info' },
  sent: { text: 'Sent to the bank', tone: 'info' },
  paid: { text: 'Paid', tone: 'good' },
  failed: { text: 'Failed', tone: 'bad' },
  reversed: { text: 'Sent back by the bank', tone: 'bad' },
  held: { text: 'On hold', tone: 'warn' },
};

export const TICKET_STATUS: Record<TicketStatus, Label> = {
  open: { text: 'Open', tone: 'info' },
  waiting_customer: { text: 'Waiting for the shop', tone: 'warn' },
  waiting_internal: { text: 'Waiting for a colleague', tone: 'warn' },
  resolved: { text: 'Resolved', tone: 'good' },
  closed: { text: 'Closed', tone: 'neutral' },
};

const TONES: Record<string, Tone> = {
  active: 'good',
  approved: 'good',
  succeeded: 'good',
  completed: 'good',
  paid: 'good',
  ready: 'good',
  delivered: 'good',
  issued: 'info',
  running: 'info',
  queued: 'neutral',
  done: 'good',
  processing: 'info',
  submitted: 'info',
  open: 'info',
  pending: 'warn',
  part_paid: 'warn',
  requested: 'warn',
  overdue: 'bad',
  failed: 'bad',
  rejected: 'bad',
  suspended: 'bad',
  expired: 'bad',
};
export const toneOf = (status: string): Tone => TONES[status] ?? 'neutral';

/** "missing_items" becomes "Missing items". */
export function words(code: string): string {
  const text = code.replaceAll('_', ' ').replaceAll('.', ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const distance = (metres: number) =>
  metres < 1_000 ? `${metres} m` : `${(metres / 1_000).toFixed(1)} km`;
