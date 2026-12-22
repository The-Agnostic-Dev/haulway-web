import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { decideRefund } from '@/features/support/actions';
import { api } from '@/lib/api/client';
import type { Page, Refund } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Refunds' };

export default async function RefundsPage(props: PageProps<'/support/refunds'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const refunds = await api<Page<Refund>>('/v2/refunds', { query: { cursor: params.cursor } });
  return (
    <>
      <PageHead
        title="Refunds"
        note="Ask for a refund on the page of the delivery. Large ones need finance."
      />
      <DataTable
        rows={refunds.data}
        rowKey={(r) => r.id}
        empty="No refunds."
        columns={[
          { head: 'Asked', cell: (r) => dayAndTime(r.created_at, TIMEZONE.lagos) },
          {
            head: 'Delivery',
            cell: (r) => (
              <>
                {r.order_id && <Link href={`/ops/orders/${r.order_id}`}>{r.code}</Link>}
                <div className="muted small">{r.merchant.name}</div>
              </>
            ),
          },
          {
            head: 'Why',
            cell: (r) => (
              <>
                {r.reason}
                <div className="muted small">{r.requested_by}</div>
              </>
            ),
          },
          { head: 'To', cell: (r) => (r.destination === 'wallet' ? 'Wallet' : 'Card') },
          { head: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
          { head: 'Amount', num: true, cell: (r) => money(r.amount_minor, r.currency) },
          {
            head: '',
            cell: (r) =>
              r.status === 'requested' &&
              hasRole(user, 'support', 'finance') && (
                <span className="row">
                  <ActionButton action={decideRefund.bind(null, r.id, 'approve')}>
                    Approve
                  </ActionButton>
                  <ActionButton quiet action={decideRefund.bind(null, r.id, 'reject')}>
                    Reject
                  </ActionButton>
                </span>
              ),
          },
        ]}
      />
      <Pager path="/support/refunds" params={params} next={refunds.page.next_cursor} />
    </>
  );
}
