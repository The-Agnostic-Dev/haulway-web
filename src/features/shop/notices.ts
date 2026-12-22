import type { NotificationPreferences } from '@/lib/api/types';

export const NOTICES: { key: keyof NotificationPreferences; text: string }[] = [
  { key: 'delivered', text: 'A parcel is delivered' },
  { key: 'failed_attempt', text: 'A parcel could not be handed over' },
  { key: 'returned', text: 'A parcel comes back' },
  { key: 'low_balance', text: 'The wallet is almost empty' },
  { key: 'payout', text: 'A payout is sent' },
  { key: 'invoice', text: 'There is a new invoice' },
];
