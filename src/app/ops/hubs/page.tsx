import Link from 'next/link';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { get } from '@/lib/api/client';
import type { Hub } from '@/lib/api/ops-types';
import { CITY_NAME } from '@/lib/dates';

export const metadata = { title: 'Hubs' };

export default async function HubsPage() {
  const hubs = await get<Hub[]>('/v2/ops/hubs');
  return (
    <>
      <PageHead title="Hubs" note="Parcels that wait to be picked up or sent back." />
      <DataTable
        rows={hubs}
        rowKey={(h) => h.id}
        empty="No hubs."
        columns={[
          { head: 'Hub', cell: (h) => <Link href={`/ops/hubs/${h.id}`}>{h.name}</Link> },
          { head: 'City', cell: (h) => CITY_NAME[h.city] },
          { head: 'Address', cell: (h) => h.address },
          { head: 'Parcels', num: true, cell: (h) => h.parcels },
          {
            head: 'Too long here',
            num: true,
            cell: (h) => (h.overdue > 0 ? <Badge tone="bad">{h.overdue}</Badge> : 0),
          },
        ]}
      />
    </>
  );
}
