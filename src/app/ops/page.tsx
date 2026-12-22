import Link from 'next/link';
import { Refresher } from '@/components/refresher';
import { PageHead, Stats } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { get } from '@/lib/api/client';
import type { Board, OpsOverview } from '@/lib/api/ops-types';
import { asCity, plainDay } from '@/lib/dates';
import { money, percent } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Today' };

export default async function TodayPage(props: PageProps<'/ops'>) {
  const params = await readParams(props.searchParams);
  const city = asCity(params.city);
  const [now, board] = await Promise.all([
    get<OpsOverview>('/v2/ops/overview', { city, day: params.day }),
    get<Board>('/v2/ops/dispatch/board', { city }),
  ]);
  const onTrip = Math.min(
    board.riders.filter((rider) => rider.active_orders > 0).length,
    now.riders_online,
  );
  const boardLink = `/ops/dispatch?city=${city}`;
  return (
    <>
      <PageHead title="Today" note={plainDay(now.day)}>
        <form className="row">
          <input type="hidden" name="city" value={city} />
          <input type="date" name="day" aria-label="Day" defaultValue={now.day} />
          <button className="button quiet">Show</button>
        </form>
      </PageHead>
      <CityTabs path="/ops" params={params} city={city} />
      <Refresher seconds={60} />
      <Stats
        items={[
          { label: 'Booked', value: now.booked, note: `${now.cancelled} cancelled` },
          { label: 'Delivered', value: now.delivered, note: `${now.returned} returned` },
          { label: 'On time', value: percent(now.on_time_rate) },
          { label: 'Income', value: money(now.revenue_minor, now.currency) },
        ]}
      />
      <Stats
        items={[
          {
            label: 'Waiting for a rider',
            value: now.waiting,
            note: <Link href={boardLink}>Open dispatch</Link>,
          },
          {
            label: 'Riders online',
            value: now.riders_online,
            note: `${onTrip} on a trip`,
          },
          {
            label: 'Time to find a rider',
            value:
              now.median_minutes_to_rider === null
                ? 'n/a'
                : `${Math.round(now.median_minutes_to_rider)} min`,
            note: 'Half of the deliveries are faster',
          },
        ]}
      />
    </>
  );
}
