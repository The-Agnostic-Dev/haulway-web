import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { PageHead } from '@/components/ui';
import { InvoiceView } from '@/features/money/invoice-view';
import { recordInvoicePayment } from '@/features/ops/finance-actions';
import { get } from '@/lib/api/client';
import type { InvoiceDetail } from '@/lib/api/types';
import { requireStaff } from '@/lib/auth';
import { toInput } from '@/lib/money';

export const metadata = { title: 'Invoice' };

export default async function OpsInvoicePage(props: PageProps<'/ops/invoices/[id]'>) {
  const [{ id }] = await Promise.all([props.params, requireStaff('finance')]);
  const invoice = await get<InvoiceDetail>(`/v2/invoices/${id}`);
  return (
    <>
      <PageHead title={`Invoice ${invoice.number}`} note={invoice.merchant.name}>
        {invoice.open_minor > 0 && invoice.status !== 'void' && (
          <DialogForm
            open="Payment came in"
            title="Payment came in"
            submit="Save"
            action={recordInvoicePayment.bind(null, id)}
          >
            <Field
              name="amount"
              errorName="amount_minor"
              label={`Amount in ${invoice.currency}`}
              input={{
                inputMode: 'decimal',
                defaultValue: toInput(invoice.open_minor),
                required: true,
              }}
            />
            <Field
              name="reference"
              label="Reference on the bank statement"
              input={{ required: true, minLength: 3 }}
            />
          </DialogForm>
        )}
      </PageHead>
      <InvoiceView invoice={invoice} />
    </>
  );
}
