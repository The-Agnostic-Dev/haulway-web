import Link from 'next/link';
import { DataTable } from '@/components/table';
import { PayoutBadge } from '@/components/ui';
import type { Payout } from '@/lib/api/types';
import { plainDay } from '@/lib/dates';
import { money } from '@/lib/money';

export function PayoutTable(props: { rows: Payout[]; base: string; showPayee?: boolean }) {
  return (
    <DataTable
      rows={props.rows}
      rowKey={(p) => p.id}
      empty="No payouts yet. We pay out cash the working day after riders hand it in."
      columns={[
        {
          head: 'Date',
          cell: (p) => <Link href={`${props.base}/${p.id}`}>{plainDay(p.business_date)}</Link>,
        },
        ...(props.showPayee
          ? [
              {
                head: 'To',
                cell: (p: Payout) => (
                  <>
                    {p.payee.name}
                    <div className="muted small">{p.payee.type === 'rider' ? 'Rider' : 'Shop'}</div>
                  </>
                ),
              },
            ]
          : []),
        {
          head: 'Bank',
          cell: (p) => `${p.bank_name ?? ''} ${p.account_last4 ? `...${p.account_last4}` : ''}`,
        },
        { head: 'Status', cell: (p) => <PayoutBadge status={p.status} /> },
        { head: 'Costs', num: true, cell: (p) => money(p.fee_minor, p.currency) },
        { head: 'Amount', num: true, cell: (p) => money(p.net_minor, p.currency) },
      ]}
    />
  );
}
