import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField, TextArea } from '@/components/form';
import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { openTicket } from '@/features/support/actions';
import { CATEGORIES } from '@/features/support/categories';
import { TicketTable } from '@/features/support/ticket-table';
import { api } from '@/lib/api/client';
import type { Page, Ticket } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Support' };

export default async function SupportPage(props: PageProps<'/m/support'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const tickets = await api<Page<Ticket>>('/v2/support/tickets', {
    query: { cursor: params.cursor },
  });
  return (
    <>
      <PageHead title="Support" note="We answer every day from 7:00 to 21:00.">
        <DialogForm open="Ask a question" title="Ask a question" submit="Send" action={openTicket}>
          <SelectField name="category" label="What is it about?" options={CATEGORIES} />
          <Field
            name="order_code"
            label="Delivery (optional)"
            input={{ placeholder: 'HW-ABCD-1234' }}
          />
          <Field name="subject" label="In a few words" input={{ required: true, minLength: 3 }} />
          <TextArea name="body" label="Tell us more" textarea={{ required: true, rows: 5 }} />
        </DialogForm>
      </PageHead>
      <TicketTable rows={tickets.data} base="/m/support" zone={TIMEZONE[shop.city]} />
      <Pager path="/m/support" params={params} next={tickets.page.next_cursor} />
    </>
  );
}
