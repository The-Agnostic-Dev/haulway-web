import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { Card, Notice, OrderBadge, PageHead } from '@/components/ui';
import { cancelOrder, changeOrder, requestRider } from '@/features/orders/actions';
import { SlotPick } from '@/features/orders/booking-parts';
import { DeliveryFacts, MoneyFacts, RiderFacts } from '@/features/orders/order-facts';
import { OrderTimeline } from '@/features/orders/timeline';
import { ClaimForm } from '@/features/money/claim-form';
import { get } from '@/lib/api/client';
import type { OrderDetail, Slot } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';
import { CAN_CANCEL } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Delivery' };

export default async function OrderPage(props: PageProps<'/m/orders/[id]'>) {
  const [{ id }, params, { shop }] = await Promise.all([
    props.params,
    readParams(props.searchParams),
    requireMerchant(),
  ]);
  const order = await get<OrderDetail>(`/v2/orders/${id}`);
  const zone = TIMEZONE[shop.city];
  const open = CAN_CANCEL.includes(order.status);
  const pickTime = order.service === 'scheduled' && !order.rider_id && open;
  const slots = pickTime ? await get<Slot[]>('/v2/slots', { city: shop.city }) : [];
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {order.code} <OrderBadge status={order.status} />
          </span>
        }
        note={order.merchant_reference && `Your order ${order.merchant_reference}`}
      >
        <Link className="button quiet" href={`/t/${order.code}`}>
          Tracking page
        </Link>
        {order.status === 'delivered' && (
          <Link className="button quiet" href={`/m/orders/new?from=${order.id}`}>
            Book again
          </Link>
        )}
        {order.status === 'confirmed' && !order.rider && (
          <ActionButton action={requestRider.bind(null, order.id)}>Find a rider</ActionButton>
        )}
        {open && (
          <DialogForm
            quiet
            open="Change details"
            title="Change details"
            submit="Save"
            action={changeOrder.bind(null, order.id, shop.city)}
          >
            <Field
              name="recipient_name"
              label="Name"
              input={{ defaultValue: order.recipient.name }}
            />
            <Field
              name="recipient_phone"
              label="Phone"
              input={{ defaultValue: order.recipient.phone }}
            />
            <Field
              name="dropoff_note"
              label="Note for the rider"
              input={{ defaultValue: order.dropoff.note ?? '' }}
            />
            <Field
              name="package_note"
              label="What is in it"
              input={{ defaultValue: order.package.note ?? '' }}
            />
            <Field
              name="merchant_reference"
              label="Your order number"
              input={{ defaultValue: order.merchant_reference ?? '' }}
            />
          </DialogForm>
        )}
        {pickTime && slots.length > 0 && (
          <DialogForm
            quiet
            open="Pickup time"
            title="Change the pickup time"
            submit="Save"
            action={changeOrder.bind(null, order.id, shop.city)}
          >
            <label className="field">
              <span className="label">Pickup time</span>
              <SlotPick
                name="scheduled_for"
                slots={slots}
                zone={zone}
                defaultValue={order.scheduled_for ?? ''}
              />
            </label>
          </DialogForm>
        )}
        {open && (
          <DialogForm
            danger
            open="Cancel"
            title="Cancel this delivery?"
            submit="Cancel delivery"
            action={cancelOrder.bind(null, order.id)}
          >
            <p>
              {order.assigned_at
                ? 'A rider is on the way. More than 5 minutes after we found the rider, half of the fee is charged.'
                : 'This is free, no rider is on the way yet.'}
            </p>
            <Field name="reason" label="Why?" input={{ required: true, minLength: 2 }} />
          </DialogForm>
        )}
        {['delivered', 'returned', 'returning'].includes(order.status) && (
          <ClaimForm
            orderId={order.id}
            currency={order.currency}
            declared={order.package.declared_value_minor}
          />
        )}
      </PageHead>
      {params.booked && (
        <p>
          <Notice tone="good">Booked. We are looking for a rider.</Notice>
        </p>
      )}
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
