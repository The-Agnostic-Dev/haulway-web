import Link from 'next/link';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { api } from '@/lib/api/client';
import type { Invoice, Page } from '@/lib/api/types';
import { requireStaff } from '@/lib/auth';
import { plainDay } from '@/lib/dates';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Invoices' };

export default async function OpsInvoicesPage(props: PageProps<'/ops/invoices'>) {
  const [params] = await Promise.all([readParams(props.searchParams), requireStaff('finance')]);
  const invoices = await api<Page<Invoice>>('/v2/invoices', { query: { cursor: params.cursor } });
  return (
    <>
      <PageHead title="Invoices" note="Made on the first day of every month." />
      <DataTable
        rows={invoices.data}
        rowKey={(i) => i.id}
        empty="No invoices."
        columns={[
          { head: 'Number', cell: (i) => <Link href={`/ops/invoices/${i.id}`}>{i.number}</Link> },
          { head: 'Shop', cell: (i) => i.merchant.name },
          { head: 'Status', cell: (i) => <StatusBadge status={i.status} /> },
          { head: 'Pay before', cell: (i) => plainDay(i.due_on) },
          { head: 'Total', num: true, cell: (i) => money(i.total_minor, i.currency) },
          { head: 'Still to pay', num: true, cell: (i) => money(i.open_minor, i.currency) },
        ]}
      />
      <Pager path="/ops/invoices" params={params} next={invoices.page.next_cursor} />
    </>
  );
}
