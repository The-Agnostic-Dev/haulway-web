import Link from 'next/link';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { get } from '@/lib/api/client';
import type { CashRow } from '@/lib/api/ops-types';
import { CITY_CURRENCY, TIMEZONE, asCity, dayAndTime } from '@/lib/dates';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Rider cash' };

const isOld = (at: string) => Date.now() - new Date(at).getTime() > 24 * 3_600_000;

export default async function CashPage(props: PageProps<'/ops/cash'>) {
  const params = await readParams(props.searchParams);
  const city = asCity(params.city);
  const rows = await get<CashRow[]>('/v2/ops/cash', { city });
  const total = rows.reduce((sum, r) => sum + r.cash_minor, 0);
  return (
    <>
      <PageHead
        title="Rider cash"
        note={`${money(total, CITY_CURRENCY[city])} is still with riders.`}
      />
      <CityTabs path="/ops/cash" params={params} city={city} />
      <DataTable
        rows={rows}
        rowKey={(r) => r.rider_id}
        empty="Everything was handed in."
        columns={[
          { head: 'Rider', cell: (r) => <Link href={`/ops/cash/${r.rider_id}`}>{r.name}</Link> },
          { head: 'Phone', cell: (r) => r.phone },
          { head: 'Deliveries', num: true, cell: (r) => r.deliveries },
          {
            head: 'Oldest',
            cell: (r) => (
              <span className="row">
                {dayAndTime(r.oldest_at, TIMEZONE[city])}
                {isOld(r.oldest_at) && <Badge tone="bad">More than a day</Badge>}
              </span>
            ),
          },
          { head: 'Cash', num: true, cell: (r) => money(r.cash_minor, r.currency) },
        ]}
      />
    </>
  );
}
