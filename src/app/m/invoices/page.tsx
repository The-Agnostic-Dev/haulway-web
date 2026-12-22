import Link from 'next/link';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { api } from '@/lib/api/client';
import type { Invoice, Page } from '@/lib/api/types';
import { plainDay } from '@/lib/dates';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Invoices' };

export default async function InvoicesPage(props: PageProps<'/m/invoices'>) {
  const params = await readParams(props.searchParams);
  const invoices = await api<Page<Invoice>>('/v2/invoices', { query: { cursor: params.cursor } });
  return (
    <>
      <PageHead
        title="Invoices"
        note="One per month. Pay by bank transfer with the invoice number."
      />
      <DataTable
        rows={invoices.data}
        rowKey={(i) => i.id}
        empty="No invoices yet. The first one comes on the first day of next month."
        columns={[
          { head: 'Number', cell: (i) => <Link href={`/m/invoices/${i.id}`}>{i.number}</Link> },
          { head: 'Month', cell: (i) => plainDay(i.period_start) },
          { head: 'Status', cell: (i) => <StatusBadge status={i.status} /> },
          { head: 'Pay before', cell: (i) => plainDay(i.due_on) },
          { head: 'Total', num: true, cell: (i) => money(i.total_minor, i.currency) },
          { head: 'Still to pay', num: true, cell: (i) => money(i.open_minor, i.currency) },
        ]}
      />
      <Pager path="/m/invoices" params={params} next={invoices.page.next_cursor} />
    </>
  );
}
