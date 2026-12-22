import { DataTable } from '@/components/table';
import { Card, Facts, StatusBadge } from '@/components/ui';
import type { InvoiceDetail } from '@/lib/api/types';
import { plainDay } from '@/lib/dates';
import { money } from '@/lib/money';

export function InvoiceView({ invoice }: { invoice: InvoiceDetail }) {
  const { currency } = invoice;
  return (
    <div className="stack">
      <Card>
        <Facts
          items={[
            ['Status', <StatusBadge key="s" status={invoice.status} />],
            ['Period', `${plainDay(invoice.period_start)} to ${plainDay(invoice.period_end)}`],
            ['Pay before', plainDay(invoice.due_on)],
            ['Before VAT', money(invoice.subtotal_minor, currency)],
            ['VAT', money(invoice.vat_minor, currency)],
            ['Total', money(invoice.total_minor, currency)],
            ['Paid', money(invoice.paid_minor, currency)],
            ['Still to pay', <strong key="o">{money(invoice.open_minor, currency)}</strong>],
          ]}
        />
      </Card>
      <DataTable
        rows={invoice.lines}
        rowKey={(line) => line.id}
        empty="No lines."
        columns={[
          { head: 'What', cell: (line) => line.description },
          { head: 'Number', num: true, cell: (line) => line.quantity },
          { head: 'Each', num: true, cell: (line) => money(line.unit_minor, currency) },
          { head: 'Amount', num: true, cell: (line) => money(line.amount_minor, currency) },
        ]}
      />
    </div>
  );
}
