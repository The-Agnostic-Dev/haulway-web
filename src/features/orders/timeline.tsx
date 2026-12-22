import type { Currency, OrderEvent } from '@/lib/api/types';
import { dayAndTime } from '@/lib/dates';
import { ORDER_STATUS, words } from '@/lib/labels';
import { money } from '@/lib/money';

const ACTOR: Record<string, string> = {
  merchant: 'by the shop',
  rider: 'by the rider',
  staff: 'by Haulway',
  api: 'through the API',
  recipient: 'by the recipient',
};

const DETAILS: Record<string, (value: unknown, currency: Currency) => string | null> = {
  reason: (v) => String(v),
  hub: (v) => `At ${String(v)}`,
  shelf: (v) => (v ? `Shelf ${String(v)}` : null),
  round: (v) => `Round ${String(v)}`,
  fee_minor: (v, currency) => (Number(v) > 0 ? `Charged ${money(Number(v), currency)}` : null),
  waiting_minor: (v, currency) =>
    Number(v) > 0 ? `Waiting time ${money(Number(v), currency)}` : null,
};

export function eventTitle(event: OrderEvent): string {
  if (event.to && event.to !== event.from) return ORDER_STATUS[event.to].text;
  return words(event.type);
}

export function eventDetails(event: OrderEvent, currency: Currency): string[] {
  return Object.entries(event.data)
    .map(([name, value]) => (value == null ? null : (DETAILS[name]?.(value, currency) ?? null)))
    .filter((line): line is string => line !== null);
}

export function OrderTimeline(props: { events: OrderEvent[]; zone: string; currency: Currency }) {
  return (
    <ol className="timeline">
      {props.events.map((event) => (
        <li key={event.id}>
          <strong>{eventTitle(event)}</strong>{' '}
          <span className="muted small">
            {dayAndTime(event.at, props.zone)} {ACTOR[event.actor]}
          </span>
          {eventDetails(event, props.currency).map((line) => (
            <div key={line} className="small">
              {line}
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}
