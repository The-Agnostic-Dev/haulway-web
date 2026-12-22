import { Card, Facts } from '@/components/ui';
import type { OrderDetail } from '@/lib/api/types';
import { dayAndTime } from '@/lib/dates';
import { SERVICE, distance, words } from '@/lib/labels';
import { money } from '@/lib/money';

export function DeliveryFacts({ order, zone }: { order: OrderDetail; zone: string }) {
  const proof = order.proofs.at(-1);
  return (
    <Card title="Delivery">
      <Facts
        items={[
          ['To', order.recipient.name],
          [
            'Phone',
            <a key="p" href={`tel:${order.recipient.phone}`}>
              {order.recipient.phone}
            </a>,
          ],
          ['Address', order.dropoff.address],
          ['Note', order.dropoff.note],
          ['Service', SERVICE[order.service]],
          ['Pickup planned', order.scheduled_for && dayAndTime(order.scheduled_for, zone)],
          ['Promised', order.promised_at && dayAndTime(order.promised_at, zone)],
          ['Distance', distance(order.distance_m)],
          ['Parcel', [words(order.package.size), order.package.note].filter(Boolean).join(', ')],
          ['Delivery code', order.delivery_code && <strong key="c">{order.delivery_code}</strong>],
          ['Handed over with', proof && words(proof.kind)],
          ['Received by', proof?.received_by],
          ['Cancelled because', order.cancel_reason],
        ]}
      />
    </Card>
  );
}

export function RiderFacts({ order }: { order: OrderDetail }) {
  if (!order.rider) return <Card title="Rider">No rider yet.</Card>;
  const { rider } = order;
  return (
    <Card title="Rider">
      <Facts
        items={[
          ['Name', rider.name],
          [
            'Phone',
            <a key="p" href={`tel:${rider.phone}`}>
              {rider.phone}
            </a>,
          ],
          ['Vehicle', [words(rider.vehicle_type), rider.plate_number].filter(Boolean).join(', ')],
          ['Rating', rider.rating.toFixed(1)],
        ]}
      />
    </Card>
  );
}

const PAID_WITH = { wallet: 'Wallet', card: 'Card', invoice: 'Invoice' } as const;

export function MoneyFacts({ order }: { order: OrderDetail }) {
  const { currency } = order;
  return (
    <Card title="Money">
      <Facts
        items={[
          ['Fee', money(order.fee_minor, currency)],
          ['Waiting time', order.waiting_minor > 0 ? money(order.waiting_minor, currency) : null],
          ['Paid with', PAID_WITH[order.payment_method]],
          ['Cash to collect', order.cod_minor > 0 ? money(order.cod_minor, currency) : null],
          [
            'Value of the parcel',
            order.package.declared_value_minor > 0
              ? money(order.package.declared_value_minor, currency)
              : null,
          ],
        ]}
      />
    </Card>
  );
}
