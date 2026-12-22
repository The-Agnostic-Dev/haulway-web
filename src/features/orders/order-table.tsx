import Link from 'next/link';
import { DataTable, type Column } from '@/components/table';
import { Badge, OrderBadge } from '@/components/ui';
import type { OrderRow } from '@/lib/api/types';
import { dayAndTime } from '@/lib/dates';
import { money } from '@/lib/money';

export function OrderTable(props: {
  rows: OrderRow[];
  zone: string;
  base: string;
  showShop?: boolean;
}) {
  const shop: Column<OrderRow> = { head: 'Shop', cell: (o) => o.merchant.name };
  return (
    <DataTable
      rows={props.rows}
      rowKey={(o) => o.id}
      empty="No deliveries here."
      columns={[
        {
          head: 'Delivery',
          cell: (o) => (
            <>
              <Link href={`${props.base}/${o.id}`}>{o.code}</Link>
              <div className="muted small">{o.merchant_reference}</div>
            </>
          ),
        },
        ...(props.showShop ? [shop] : []),
        {
          head: 'To',
          cell: (o) => (
            <>
              {o.recipient.name}
              <div className="muted small">{o.dropoff.address}</div>
            </>
          ),
        },
        {
          head: 'Status',
          cell: (o) => (
            <div className="row">
              <OrderBadge status={o.status} />
              {o.is_late && <Badge tone="bad">Late</Badge>}
            </div>
          ),
        },
        { head: 'Booked', cell: (o) => dayAndTime(o.created_at, props.zone) },
        {
          head: 'Cash to collect',
          num: true,
          cell: (o) => (o.cod_minor ? money(o.cod_minor, o.currency) : ''),
        },
        { head: 'Fee', num: true, cell: (o) => money(o.fee_minor + o.waiting_minor, o.currency) },
      ]}
    />
  );
}
