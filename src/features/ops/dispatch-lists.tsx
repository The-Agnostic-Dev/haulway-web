import Link from 'next/link';
import { DataTable } from '@/components/table';
import { Badge, Card, OrderBadge } from '@/components/ui';
import type { BoardOrder, BoardRider } from '@/lib/api/ops-types';
import { clockTime, dayAndTime, relative } from '@/lib/dates';
import { SERVICE, words } from '@/lib/labels';
import { AssignDialog } from './assign-dialog';

const isLate = (order: BoardOrder) =>
  order.promised_at !== null && new Date(order.promised_at) < new Date();

export function WaitingList(props: { orders: BoardOrder[]; zone: string; canAssign: boolean }) {
  return (
    <DataTable
      rows={props.orders}
      rowKey={(o) => o.id}
      empty="Nothing here."
      columns={[
        {
          head: 'Delivery',
          cell: (o) => (
            <>
              <Link href={`/ops/orders/${o.id}`}>{o.code}</Link>
              <div className="muted small">{o.merchant_name}</div>
            </>
          ),
        },
        {
          head: 'From and to',
          cell: (o) => (
            <>
              {o.store_name}
              <div className="muted small">{o.dropoff_address}</div>
            </>
          ),
        },
        {
          head: 'Status',
          cell: (o) => (
            <span className="row">
              <OrderBadge status={o.status} />
              {isLate(o) && <Badge tone="bad">Late</Badge>}
            </span>
          ),
        },
        {
          head: 'When',
          cell: (o) => (
            <>
              {SERVICE[o.service]}
              <div className="muted small">
                {o.scheduled_for
                  ? `Pickup ${dayAndTime(o.scheduled_for, props.zone)}`
                  : o.promised_at && `Before ${clockTime(o.promised_at, props.zone)}`}
              </div>
            </>
          ),
        },
        { head: 'Offers', num: true, cell: (o) => o.offers },
        ...(props.canAssign
          ? [{ head: '', cell: (o: BoardOrder) => <AssignDialog orderId={o.id} code={o.code} /> }]
          : []),
      ]}
    />
  );
}

export function RiderList({ riders }: { riders: BoardRider[] }) {
  return (
    <Card title={`${riders.length} riders online`}>
      <ul className="timeline">
        {riders.map((r) => (
          <li key={r.id}>
            <Link href={`/ops/riders/${r.id}`}>{r.name}</Link>
            <div className="muted small">
              {words(r.vehicle_type)}, {r.rating.toFixed(1)} ★,{' '}
              {r.active_orders ? `${r.active_orders} on the way` : 'free'}
            </div>
            {!r.is_fresh && (
              <div className="small error">
                {r.recorded_at ? `Last seen ${relative(r.recorded_at)}` : 'No position yet'}
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
