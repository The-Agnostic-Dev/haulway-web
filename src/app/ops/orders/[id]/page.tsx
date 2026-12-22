import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { Card, OrderBadge, PageHead } from '@/components/ui';
import { returnOrder, unassignRider } from '@/features/ops/actions';
import { AssignDialog } from '@/features/ops/assign-dialog';
import { IncidentForm } from '@/features/ops/incident-form';
import { cancelOrder } from '@/features/orders/actions';
import { DeliveryFacts, MoneyFacts, RiderFacts } from '@/features/orders/order-facts';
import { OrderTimeline } from '@/features/orders/timeline';
import { RefundForm } from '@/features/support/refund-form';
import { get } from '@/lib/api/client';
import type { OrderDetail } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';
import { CAN_CANCEL } from '@/lib/labels';

export const metadata = { title: 'Delivery' };

export default async function OpsOrderPage(props: PageProps<'/ops/orders/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const [order, refundable] = await Promise.all([
    get<OrderDetail>(`/v2/orders/${id}`),
    get<{ refundable_minor: number }>(`/v2/ops/orders/${id}/refundable`),
  ]);
  const zone = TIMEZONE[order.city];
  const dispatches = hasRole(user, 'ops');
  const helps = hasRole(user, 'ops', 'support');
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {order.code} <OrderBadge status={order.status} />
          </span>
        }
        note={<Link href={`/ops/merchants/${order.merchant_id}`}>Open the shop</Link>}
      >
        {dispatches && ['confirmed', 'searching'].includes(order.status) && (
          <AssignDialog orderId={id} code={order.code} />
        )}
        {dispatches && ['assigned', 'arrived_pickup'].includes(order.status) && (
          <DialogForm
            quiet
            open="Take off the rider"
            title="Take off the rider?"
            submit="Take off"
            action={unassignRider.bind(null, id)}
          >
            <Field name="reason" label="Why?" input={{ required: true, minLength: 2 }} />
          </DialogForm>
        )}
        {helps && ['failed_attempt', 'in_transit', 'arrived_dropoff'].includes(order.status) && (
          <DialogForm
            quiet
            open="Send back"
            title="Send this parcel back to the shop?"
            submit="Send back"
            action={returnOrder.bind(null, id)}
          >
            <Field name="reason" label="Why?" input={{ required: true, minLength: 2 }} />
          </DialogForm>
        )}
        {refundable.refundable_minor > 0 && order.payment_method !== 'invoice' && (
          <RefundForm order={order} limit={refundable.refundable_minor} />
        )}
        {helps && <IncidentForm city={order.city} orderId={id} riderId={order.rider_id} />}
        {CAN_CANCEL.includes(order.status) && (
          <DialogForm
            danger
            open="Cancel"
            title="Cancel this delivery?"
            submit="Cancel delivery"
            action={cancelOrder.bind(null, id)}
          >
            <Field name="reason" label="Why?" input={{ required: true, minLength: 2 }} />
          </DialogForm>
        )}
      </PageHead>
      <div className="columns">
        <div className="stack">
          <DeliveryFacts order={order} zone={zone} />
          <Card title="What happened">
            <OrderTimeline events={order.events} zone={zone} currency={order.currency} />
          </Card>
        </div>
        <div className="stack">
          <RiderFacts order={order} />
          <MoneyFacts order={order} />
        </div>
      </div>
    </>
  );
}
