import Link from 'next/link';
import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { Badge, PageHead, StatusBadge } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { STATUS_OPTIONS } from '@/features/ops/options';
import { api } from '@/lib/api/client';
import type { Rider } from '@/lib/api/ops-types';
import type { City, Page } from '@/lib/api/types';
import { CITY_NAME } from '@/lib/dates';
import { words } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Riders' };

export default async function RidersPage(props: PageProps<'/ops/riders'>) {
  const params = await readParams(props.searchParams);
  const { city, status, q, online, cursor } = params;
  const riders = await api<Page<Rider>>('/v2/ops/riders', {
    query: { city, status, q, online, cursor },
  });
  return (
    <>
      <PageHead title="Riders" />
      <CityTabs all path="/ops/riders" params={params} city={city as City | undefined} />
      <FilterForm
        params={params}
        keep={['city']}
        filters={[
          { name: 'q', label: 'Search', placeholder: 'Name, phone or plate' },
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
          {
            name: 'online',
            label: 'Online',
            options: [
              { value: 'true', text: 'Online now' },
              { value: 'false', text: 'Offline' },
            ],
          },
        ]}
      />
      <DataTable
        rows={riders.data}
        rowKey={(r) => r.id}
        empty="No riders found."
        columns={[
          {
            head: 'Rider',
            cell: (r) => (
              <>
                <Link href={`/ops/riders/${r.id}`}>{r.name}</Link>
                <div className="muted small">{r.phone}</div>
              </>
            ),
          },
          { head: 'City', cell: (r) => CITY_NAME[r.city] },
          {
            head: 'Vehicle',
            cell: (r) => [words(r.vehicle_type), r.plate_number].filter(Boolean).join(', '),
          },
          {
            head: 'Status',
            cell: (r) => (
              <span className="row">
                <StatusBadge status={r.status} />
                {r.is_online && <Badge tone="info">Online</Badge>}
              </span>
            ),
          },
          {
            head: 'Rating',
            num: true,
            cell: (r) => (r.ratings_count ? `${r.rating.toFixed(1)} (${r.ratings_count})` : 'None'),
          },
          { head: 'Trips in 30 days', num: true, cell: (r) => r.trips_30d },
        ]}
      />
      <Pager path="/ops/riders" params={params} next={riders.page.next_cursor} />
    </>
  );
}
