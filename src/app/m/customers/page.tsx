import Link from 'next/link';
import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { api } from '@/lib/api/client';
import type { Customer, Page } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, fullDay } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Customers' };

export default async function CustomersPage(props: PageProps<'/m/customers'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const customers = await api<Page<Customer>>('/v2/customers', {
    query: { q: params.q, blocked: params.blocked, cursor: params.cursor },
  });
  return (
    <>
      <PageHead title="Customers" note="Everyone you have sent something to." />
      <FilterForm
        params={params}
        filters={[
          { name: 'q', label: 'Search', placeholder: 'Name or phone' },
          {
            name: 'blocked',
            label: 'Blocked',
            options: [{ value: 'true', text: 'Only blocked' }],
          },
        ]}
      />
      <DataTable
        rows={customers.data}
        rowKey={(c) => c.id}
        empty="Nobody found."
        columns={[
          {
            head: 'Name',
            cell: (c) => (
              <span className="row">
                <Link href={`/m/customers/${c.id}`}>{c.name}</Link>
                {c.blocked && <Badge tone="bad">Blocked</Badge>}
              </span>
            ),
          },
          { head: 'Phone', cell: (c) => c.phone },
          { head: 'Deliveries', num: true, cell: (c) => c.orders_count },
          {
            head: 'Last one',
            cell: (c) => c.last_order_at && fullDay(c.last_order_at, TIMEZONE[shop.city]),
          },
        ]}
      />
      <Pager path="/m/customers" params={params} next={customers.page.next_cursor} />
    </>
  );
}
