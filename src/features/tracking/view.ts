import type { OrderStatus, PublicTracking } from '@/lib/api/types';
import { clockTime, dayAndTime } from '@/lib/dates';
import type { Translate } from '@/lib/i18n/messages';

const ENDED: OrderStatus[] = ['delivered', 'returned', 'cancelled'];
export const isMoving = (status: OrderStatus) => !ENDED.includes(status);

/** The one line people come for. */
export function etaText(delivery: PublicTracking, t: Translate, zone: string): string {
  if (delivery.status === 'delivered') {
    const at = delivery.timeline.find((step) => step.status === 'delivered')?.at;
    const time = at ? t('delivered', { time: dayAndTime(at, zone) }) : t('status.delivered');
    return delivery.received_by
      ? `${time}. ${t('received_by', { name: delivery.received_by })}.`
      : time;
  }
  if (!isMoving(delivery.status)) return t(`status.${delivery.status}`);
  if (delivery.eta) return t('arrives', { time: clockTime(delivery.eta.at, zone) });
  if (delivery.scheduled_for)
    return t('scheduled', { time: dayAndTime(delivery.scheduled_for, zone) });
  return '';
}
