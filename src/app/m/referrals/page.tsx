import { DataTable } from '@/components/table';
import { Card, PageHead, StatusBadge } from '@/components/ui';
import { get } from '@/lib/api/client';
import type { Referrals } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, fullDay } from '@/lib/dates';
import { money } from '@/lib/money';

export const metadata = { title: 'Invite a shop' };

export default async function ReferralsPage() {
  const { shop } = await requireMerchant();
  const info = await get<Referrals>('/v2/referrals');
  return (
    <>
      <PageHead title="Invite a shop" />
      <Card>
        <p>
          Send this link to another shop. After their first {info.deliveries_needed} deliveries you
          both get {money(info.reward_minor, info.currency)} in your wallet.
        </p>
        <p>
          <input readOnly value={info.link} aria-label="Your link" style={{ width: '100%' }} />
        </p>
      </Card>
      <div style={{ height: 16 }} />
      <DataTable
        rows={info.referrals}
        rowKey={(r) => r.name + r.created_at}
        empty="Nobody has signed up with your link yet."
        columns={[
          { head: 'Shop', cell: (r) => r.name },
          { head: 'Since', cell: (r) => fullDay(r.created_at, TIMEZONE[shop.city]) },
          {
            head: 'Deliveries',
            num: true,
            cell: (r) => `${r.deliveries} of ${info.deliveries_needed}`,
          },
          { head: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </>
  );
}
