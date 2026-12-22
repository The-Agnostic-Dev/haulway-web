import { PageHead } from '@/components/ui';
import { InvoiceView } from '@/features/money/invoice-view';
import { get } from '@/lib/api/client';
import type { InvoiceDetail } from '@/lib/api/types';

export const metadata = { title: 'Invoice' };

export default async function InvoicePage(props: PageProps<'/m/invoices/[id]'>) {
  const { id } = await props.params;
  const invoice = await get<InvoiceDetail>(`/v2/invoices/${id}`);
  return (
    <>
      <PageHead title={`Invoice ${invoice.number}`}>
        <a className="button quiet" href={`/files/invoices/${id}/lines.csv`}>
          Download as CSV
        </a>
      </PageHead>
      <InvoiceView invoice={invoice} />
    </>
  );
}
