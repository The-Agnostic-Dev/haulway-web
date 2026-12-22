import Link from 'next/link';
import { Card, PageHead, Stats } from '@/components/ui';
import { OrderTable } from '@/features/orders/order-table';
import { get, api } from '@/lib/api/client';
import type { Dashboard, OrderRow, Page, Wallet } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, plainShortDay } from '@/lib/dates';
import { money, percent } from '@/lib/money';

export const metadata = { title: 'Overview' };

export default async function OverviewPage() {
  const { user, shop } = await requireMerchant();
  const [stats, wallet, recent] = await Promise.all([
    get<Dashboard>('/v2/dashboard'),
    get<Wallet>('/v2/wallet'),
    api<Page<OrderRow>>('/v2/orders', { query: { limit: 8 } }),
  ]);
  const highest = Math.max(1, ...stats.days.map((d) => d.orders));
  const isNew = stats.orders === 0;
  return (
    <>
      <PageHead title={`Hello ${user.full_name.split(' ')[0]}`} note="The last 14 days">
        <Link className="button" href="/m/orders/new">
          Book a delivery
        </Link>
      </PageHead>
      {isNew ? (
        <Card title="Welcome!">
          <p>Ready to book your first delivery?</p>
          <Link className="button" href="/m/orders/new">
            Book your first delivery
          </Link>
        </Card>
      ) : (
        <>
          <Stats
            items={[
              {
                label: 'You can spend',
                value: money(wallet.available_minor, wallet.currency),
                note: <Link href="/m/wallet">Top up</Link>,
              },
              { label: 'Deliveries', value: stats.orders, note: `${stats.delivered} delivered` },
              { label: 'On time', value: percent(stats.on_time_rate) },
              {
                label: 'Next payout',
                value: money(wallet.next_payout_minor, wallet.currency),
                note: `${money(wallet.with_riders_minor, wallet.currency)} still with riders`,
              },
            ]}
          />
          <div className="columns">
            <Card title="Deliveries per day">
              <div className="bars" role="img" aria-label={`${stats.orders} deliveries in 14 days`}>
                {stats.days.map((d) => (
                  <div
                    key={d.day}
                    style={{ height: `${(100 * d.orders) / highest}%` }}
                    title={`${plainShortDay(d.day)}: ${d.orders}`}
                  />
                ))}
              </div>
            </Card>
            <Card title="Where they go">
              <table>
                <tbody>
                  {stats.top_areas.map((area) => (
                    <tr key={area.name}>
                      <td>{area.name}</td>
                      <td className="num">{area.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
          <div className="between" style={{ margin: '24px 0 12px' }}>
            <h2 style={{ margin: 0 }}>Latest deliveries</h2>
            <Link href="/m/orders">All deliveries</Link>
          </div>
          <OrderTable rows={recent.data} zone={TIMEZONE[shop.city]} base="/m/orders" />
        </>
      )}
    </>
  );
}
