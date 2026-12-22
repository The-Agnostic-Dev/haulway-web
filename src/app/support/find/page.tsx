import { FilterForm } from '@/components/filter-form';
import { PageHead } from '@/components/ui';
import { OrderTable } from '@/features/orders/order-table';
import { api } from '@/lib/api/client';
import type { OrderRow, Page } from '@/lib/api/types';
import { TIMEZONE } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Find a delivery' };

export default async function FindPage(props: PageProps<'/support/find'>) {
  const params = await readParams(props.searchParams);
  const found = params.q
    ? await api<Page<OrderRow>>('/v2/orders', { query: { q: params.q, limit: 25 } })
    : null;
  return (
    <>
      <PageHead
        title="Find a delivery"
        note="By code, name, phone number or the shop's own number."
      />
      <FilterForm params={params} filters={[{ name: 'q', label: 'Search' }]} />
      {found && <OrderTable showShop rows={found.data} zone={TIMEZONE.lagos} base="/ops/orders" />}
    </>
  );
}
