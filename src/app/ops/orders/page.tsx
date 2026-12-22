import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { OrderFilters } from '@/features/orders/filters';
import { OrderTable } from '@/features/orders/order-table';
import { orderQuery } from '@/features/orders/query';
import { OrderTabs } from '@/features/orders/tabs';
import { api } from '@/lib/api/client';
import type { OrderRow, Page } from '@/lib/api/types';
import { TIMEZONE, asCity } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Deliveries' };

export default async function OpsOrdersPage(props: PageProps<'/ops/orders'>) {
  const params = await readParams(props.searchParams);
  const city = asCity(params.city);
  const orders = await api<Page<OrderRow>>('/v2/orders', {
    query: {
      ...orderQuery(params, city),
      city,
      merchant_id: params.merchant,
      rider_id: params.rider,
    },
  });
  return (
    <>
      <PageHead title="Deliveries" />
      <CityTabs path="/ops/orders" params={params} city={city} />
      <OrderTabs path="/ops/orders" params={params} />
      <OrderFilters params={params} />
      <OrderTable showShop rows={orders.data} zone={TIMEZONE[city]} base="/ops/orders" />
      <Pager path="/ops/orders" params={params} next={orders.page.next_cursor} />
    </>
  );
}
