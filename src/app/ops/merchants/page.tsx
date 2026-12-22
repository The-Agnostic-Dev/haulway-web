import Link from 'next/link';
import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { STATUS_OPTIONS } from '@/features/ops/options';
import { CityTabs } from '@/features/ops/city-tabs';
import { api } from '@/lib/api/client';
import type { MerchantListRow } from '@/lib/api/ops-types';
import type { City, Page } from '@/lib/api/types';
import { CITY_NAME } from '@/lib/dates';
import { words } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Shops' };

export default async function MerchantsPage(props: PageProps<'/ops/merchants'>) {
  const params = await readParams(props.searchParams);
  const { city, status, q, cursor } = params;
  const merchants = await api<Page<MerchantListRow>>('/v2/ops/merchants', {
    query: { city, status, q, cursor },
  });
  return (
    <>
      <PageHead title="Shops" />
      <CityTabs all path="/ops/merchants" params={params} city={city as City | undefined} />
      <FilterForm
        params={params}
        keep={['city']}
        filters={[
          { name: 'q', label: 'Search', placeholder: 'Name or email' },
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
        ]}
      />
      <DataTable
        rows={merchants.data}
        rowKey={(m) => m.id}
        empty="No shops found."
        columns={[
          {
            head: 'Shop',
            cell: (m) => (
              <>
                <Link href={`/ops/merchants/${m.id}`}>{m.name}</Link>
                <div className="muted small">{m.contact_email}</div>
              </>
            ),
          },
          { head: 'City', cell: (m) => CITY_NAME[m.city] },
          { head: 'Status', cell: (m) => <StatusBadge status={m.status} /> },
          { head: 'Pays by', cell: (m) => words(m.billing_mode) },
          { head: 'Deliveries in 30 days', num: true, cell: (m) => m.orders_30d },
        ]}
      />
      <Pager path="/ops/merchants" params={params} next={merchants.page.next_cursor} />
    </>
  );
}
