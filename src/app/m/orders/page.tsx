import Link from 'next/link';
import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { OrderFilters } from '@/features/orders/filters';
import { OrderTable } from '@/features/orders/order-table';
import { countGroups, orderQuery } from '@/features/orders/query';
import { OrderTabs } from '@/features/orders/tabs';
import { api, get } from '@/lib/api/client';
import type { OrderRow, OrderStatus, Page, Store } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Deliveries' };

export default async function OrdersPage(props: PageProps<'/m/orders'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const [orders, counts, stores] = await Promise.all([
    api<Page<OrderRow>>('/v2/orders', { query: orderQuery(params, shop.city) }),
    get<Partial<Record<OrderStatus, number>>>('/v2/orders/counts'),
    get<Store[]>('/v2/stores'),
  ]);
  return (
    <>
      <PageHead title="Deliveries">
        <Link className="button quiet" href="/m/bulk">
          Upload a list
        </Link>
        <Link className="button" href="/m/orders/new">
          Book a delivery
        </Link>
      </PageHead>
      <OrderTabs path="/m/orders" params={params} counts={countGroups(counts)} />
      <OrderFilters params={params} stores={stores} />
      <OrderTable rows={orders.data} zone={TIMEZONE[shop.city]} base="/m/orders" />
      <Pager path="/m/orders" params={params} next={orders.page.next_cursor} />
    </>
  );
}
