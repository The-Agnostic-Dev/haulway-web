import Link from 'next/link';
import { PageHead, TicketBadge } from '@/components/ui';
import { Conversation } from '@/features/support/conversation';
import { get } from '@/lib/api/client';
import type { TicketDetail } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';

export const metadata = { title: 'Ticket' };

export default async function TicketPage(props: PageProps<'/m/support/[id]'>) {
  const [{ id }, { shop }] = await Promise.all([props.params, requireMerchant()]);
  const ticket = await get<TicketDetail>(`/v2/support/tickets/${id}`);
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {ticket.subject} <TicketBadge status={ticket.status} />
          </span>
        }
        note={
          <>
            Ticket #{ticket.number}
            {ticket.order && (
              <>
                {' about '}
                <Link href={`/m/orders/${ticket.order.id}`}>{ticket.order.code}</Link>
              </>
            )}
          </>
        }
      />
      <Conversation ticket={ticket} zone={TIMEZONE[shop.city]} />
    </>
  );
}
