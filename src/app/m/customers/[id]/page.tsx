import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { Badge, Card, Facts, OrderBadge, PageHead } from '@/components/ui';
import { blockCustomer, changeCustomer } from '@/features/shop/actions';
import { get } from '@/lib/api/client';
import type { CustomerDetail } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';
import { money } from '@/lib/money';

export const metadata = { title: 'Customer' };

export default async function CustomerPage(props: PageProps<'/m/customers/[id]'>) {
  const [{ id }, { shop }] = await Promise.all([props.params, requireMerchant()]);
  const customer = await get<CustomerDetail>(`/v2/customers/${id}`);
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {customer.name} {customer.blocked && <Badge tone="bad">Blocked</Badge>}
          </span>
        }
      >
        <Link className="button" href={`/m/orders/new?customer=${id}`}>
          Book a delivery
        </Link>
        <DialogForm
          quiet
          open="Change"
          title="Change customer"
          submit="Save"
          action={changeCustomer.bind(null, id)}
        >
          <Field name="name" label="Name" input={{ defaultValue: customer.name, required: true }} />
          <Field
            name="email"
            label="Email"
            input={{ type: 'email', defaultValue: customer.email ?? '' }}
          />
        </DialogForm>
        <ActionButton quiet action={blockCustomer.bind(null, id, !customer.blocked)}>
          {customer.blocked ? 'Unblock' : 'Block'}
        </ActionButton>
      </PageHead>
      <div className="columns">
        <Card title="Contact">
          <Facts
            items={[
              ['Phone', customer.phone],
              ['Email', customer.email],
              ['Deliveries', customer.orders_count],
            ]}
          />
        </Card>
        <Card title="Addresses">
          <ul>
            {customer.addresses.map((a) => (
              <li key={a.id}>
                {a.address}
                {a.note && <div className="muted small">{a.note}</div>}
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <h2 style={{ margin: '24px 0 12px' }}>Deliveries</h2>
      <DataTable
        rows={customer.orders}
        rowKey={(o) => o.id}
        empty="None yet."
        columns={[
          { head: 'Delivery', cell: (o) => <Link href={`/m/orders/${o.id}`}>{o.code}</Link> },
          { head: 'Status', cell: (o) => <OrderBadge status={o.status} /> },
          { head: 'Booked', cell: (o) => dayAndTime(o.created_at, TIMEZONE[shop.city]) },
          { head: 'Fee', num: true, cell: (o) => money(o.fee_minor, shop.currency) },
        ]}
      />
    </>
  );
}
