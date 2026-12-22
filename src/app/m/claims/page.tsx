import Link from 'next/link';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { Notice, PageHead, StatusBadge } from '@/components/ui';
import { api } from '@/lib/api/client';
import type { Claim, Page } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, fullDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Claims' };

export default async function ClaimsPage(props: PageProps<'/m/claims'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const claims = await api<Page<Claim>>('/v2/claims', { query: { cursor: params.cursor } });
  return (
    <>
      <PageHead
        title="Claims"
        note="To make a claim, open the delivery and choose “Something is wrong”. You have 14 days."
      />
      {params.sent && (
        <p>
          <Notice tone="good">Your claim was sent. We answer within three working days.</Notice>
        </p>
      )}
      <DataTable
        rows={claims.data}
        rowKey={(c) => c.id}
        empty="No claims."
        columns={[
          {
            head: 'Delivery',
            cell: (c) => <Link href={`/m/orders/${c.order.id}`}>{c.order.code}</Link>,
          },
          { head: 'What', cell: (c) => words(c.kind) },
          { head: 'Sent', cell: (c) => fullDay(c.created_at, TIMEZONE[shop.city]) },
          {
            head: 'Status',
            cell: (c) => (
              <>
                <StatusBadge status={c.status} />
                {c.decision_note && <div className="small">{c.decision_note}</div>}
              </>
            ),
          },
          { head: 'Asked', num: true, cell: (c) => money(c.claimed_minor, c.currency) },
          {
            head: 'We pay',
            num: true,
            cell: (c) => (c.approved_minor === null ? '' : money(c.approved_minor, c.currency)),
          },
        ]}
      />
      <Pager path="/m/claims" params={params} next={claims.page.next_cursor} />
    </>
  );
}
