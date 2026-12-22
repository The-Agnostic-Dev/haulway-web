import { DataTable } from '@/components/table';
import { Card, Facts, Notice, PayoutBadge } from '@/components/ui';
import type { PayoutDetail } from '@/lib/api/types';
import { dayAndTime, plainDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money } from '@/lib/money';

export function PayoutView({ payout, zone }: { payout: PayoutDetail; zone: string }) {
  const { currency } = payout;
  return (
    <div className="stack">
      {payout.failure_reason && ['failed', 'reversed', 'held'].includes(payout.status) && (
        <Notice tone="bad">{payout.failure_reason}</Notice>
      )}
      <Card>
        <Facts
          items={[
            ['Status', <PayoutBadge key="s" status={payout.status} />],
            ['For', plainDay(payout.business_date)],
            ['Bank', payout.bank_name && `${payout.bank_name}, ending in ${payout.account_last4}`],
            ['Collected', money(payout.gross_minor, currency)],
            ['Transfer costs', money(payout.fee_minor, currency)],
            ['Paid out', <strong key="n">{money(payout.net_minor, currency)}</strong>],
            ['Paid at', payout.paid_at && dayAndTime(payout.paid_at, zone)],
          ]}
        />
      </Card>
      <DataTable
        rows={payout.lines}
        rowKey={(line) => line.id}
        empty="No lines."
        columns={[
          { head: 'Delivery', cell: (line) => line.code ?? '' },
          { head: 'Recipient', cell: (line) => line.recipient_name ?? '' },
          {
            head: 'What',
            cell: (line) => (line.kind === 'cod' ? 'Cash collected' : words(line.kind)),
          },
          {
            head: 'Delivered',
            cell: (line) => line.delivered_at && dayAndTime(line.delivered_at, zone),
          },
          { head: 'Amount', num: true, cell: (line) => money(line.amount_minor, currency) },
        ]}
      />
    </div>
  );
}
