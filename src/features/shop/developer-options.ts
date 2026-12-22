export const SCOPES = [
  { value: 'orders:read', text: 'See deliveries' },
  { value: 'orders:write', text: 'Book, change and cancel deliveries' },
  { value: 'wallet:read', text: 'See the wallet' },
  { value: 'webhooks:write', text: 'Manage webhooks' },
  { value: 'reports:read', text: 'Download reports' },
];

export const EVENTS = [
  'order.confirmed',
  'order.assigned',
  'order.picked_up',
  'order.in_transit',
  'order.delivered',
  'order.failed_attempt',
  'order.returned',
  'order.cancelled',
  'refund.completed',
  'payout.paid',
  'payout.failed',
];
