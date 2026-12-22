import { Refresher } from '@/components/refresher';
import { PageHead } from '@/components/ui';
import { BoardMap } from '@/features/ops/board-map';
import { CityTabs } from '@/features/ops/city-tabs';
import { RiderList, WaitingList } from '@/features/ops/dispatch-lists';
import { get } from '@/lib/api/client';
import type { Board } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, asCity } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Dispatch' };

export default async function DispatchPage(props: PageProps<'/ops/dispatch'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const city = asCity(params.city);
  const board = await get<Board>('/v2/ops/dispatch/board', { city });
  const waiting = board.orders.filter((o) => !o.rider_id);
  const moving = board.orders.filter((o) => o.rider_id);
  return (
    <>
      <PageHead title="Dispatch" note={`${waiting.length} waiting, ${moving.length} on the move`} />
      <CityTabs path="/ops/dispatch" params={params} city={city} />
      <Refresher seconds={20} />
      <div className="columns">
        <div className="stack">
          <BoardMap board={board} />
          <h2>Waiting for a rider</h2>
          <WaitingList orders={waiting} zone={TIMEZONE[city]} canAssign={hasRole(user, 'ops')} />
          <h2>On the move</h2>
          <WaitingList orders={moving} zone={TIMEZONE[city]} canAssign={false} />
        </div>
        <RiderList riders={board.riders} />
      </div>
    </>
  );
}
