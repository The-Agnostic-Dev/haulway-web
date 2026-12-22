import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { OrderBadge, PageHead } from '@/components/ui';
import { receiveParcel, releaseParcel } from '@/features/ops/actions';
import { get } from '@/lib/api/client';
import type { Hub, HubParcel } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, dayAndTime, fullDay } from '@/lib/dates';

export const metadata = { title: 'Hub' };

type HubDetail = Omit<Hub, 'parcels' | 'overdue'> & { parcels: HubParcel[] };

export default async function HubPage(props: PageProps<'/ops/hubs/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const hub = await get<HubDetail>(`/v2/ops/hubs/${id}`);
  const zone = TIMEZONE[hub.city];
  const works = hasRole(user, 'ops', 'support');
  return (
    <>
      <PageHead title={hub.name} note={hub.address}>
        {works && (
          <DialogForm
            open="Take in a parcel"
            title="Take in a parcel"
            submit="Take in"
            action={receiveParcel.bind(null, id)}
          >
            <Field
              name="code"
              label="Delivery code"
              input={{ required: true, placeholder: 'HW-ABCD-1234' }}
            />
            <Field name="shelf" label="Shelf (optional)" input={{ maxLength: 12 }} />
          </DialogForm>
        )}
      </PageHead>
      <DataTable
        rows={hub.parcels}
        rowKey={(p) => p.id}
        empty="The hub is empty."
        columns={[
          {
            head: 'Delivery',
            cell: (p) => (
              <>
                <Link href={`/ops/orders/${p.order_id}`}>{p.code}</Link>
                <div className="muted small">{p.merchant_name}</div>
              </>
            ),
          },
          { head: 'For', cell: (p) => p.recipient_name },
          { head: 'Status', cell: (p) => <OrderBadge status={p.status} /> },
          { head: 'Shelf', cell: (p) => p.shelf },
          { head: 'Here since', cell: (p) => dayAndTime(p.received_at, zone) },
          { head: 'Keep until', cell: (p) => p.keep_until && fullDay(p.keep_until, zone) },
          {
            head: '',
            cell: (p) =>
              works && (
                <DialogForm
                  small
                  quiet
                  open="Hand over"
                  title={`Hand over ${p.code}`}
                  submit="Hand over"
                  action={releaseParcel.bind(null, p.id)}
                >
                  <Field
                    name="released_to"
                    label="Name of the person"
                    hint="Ask for an ID."
                    input={{ required: true, minLength: 2 }}
                  />
                </DialogForm>
              ),
          },
        ]}
      />
    </>
  );
}
