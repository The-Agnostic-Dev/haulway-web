import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { ActionForm, SelectField, Submit } from '@/components/form';
import { Badge, Card, Facts, PageHead, TicketBadge } from '@/components/ui';
import { changeTicket, takeTicket } from '@/features/support/actions';
import { CATEGORIES, PRIORITIES } from '@/features/support/categories';
import { Conversation } from '@/features/support/conversation';
import { get } from '@/lib/api/client';
import type { Agent } from '@/lib/api/ops-types';
import type { TicketDetail } from '@/lib/api/types';
import { requireStaff } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';
import { TICKET_STATUS, words } from '@/lib/labels';

export const metadata = { title: 'Ticket' };

export default async function StaffTicketPage(props: PageProps<'/support/tickets/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const [ticket, agents] = await Promise.all([
    get<TicketDetail>(`/v2/support/tickets/${id}`),
    get<Agent[]>('/v2/support/agents'),
  ]);
  const zone = TIMEZONE.lagos;
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {ticket.subject} <TicketBadge status={ticket.status} />
            {ticket.is_overdue && <Badge tone="bad">Late</Badge>}
          </span>
        }
        note={`Ticket #${ticket.number}`}
      >
        {ticket.assignee?.id !== user.id && (
          <ActionButton action={takeTicket.bind(null, id, user.id)}>I take this one</ActionButton>
        )}
      </PageHead>
      <div className="columns">
        <Conversation staff ticket={ticket} zone={zone} />
        <div className="stack">
          <Card title="About">
            <Facts
              items={[
                [
                  'Shop',
                  ticket.merchant && (
                    <Link key="m" href={`/ops/merchants/${ticket.merchant.id}`}>
                      {ticket.merchant.name}
                    </Link>
                  ),
                ],
                [
                  'Delivery',
                  ticket.order && (
                    <Link key="o" href={`/ops/orders/${ticket.order.id}`}>
                      {ticket.order.code}
                    </Link>
                  ),
                ],
                ['Came in by', words(ticket.channel)],
                [
                  'First answer before',
                  ticket.first_responded_at ? null : dayAndTime(ticket.first_response_due_at, zone),
                ],
                ['Solve before', dayAndTime(ticket.resolve_due_at, zone)],
              ]}
            />
          </Card>
          <Card title="Change">
            <ActionForm action={changeTicket.bind(null, id)} done="Saved.">
              <SelectField
                name="status"
                label="Status"
                options={Object.entries(TICKET_STATUS).map(([value, { text }]) => ({
                  value,
                  text,
                }))}
                select={{ key: ticket.status, defaultValue: ticket.status }}
              />
              <SelectField
                name="priority"
                label="Priority"
                options={PRIORITIES.map((p) => ({ value: p, text: words(p) }))}
                select={{ defaultValue: ticket.priority }}
              />
              <SelectField
                name="category"
                label="About"
                options={CATEGORIES}
                select={{ defaultValue: ticket.category }}
              />
              <SelectField
                name="assignee_id"
                label="With"
                options={[
                  { value: '', text: 'Nobody' },
                  ...agents.map((a) => ({ value: a.id, text: a.name })),
                ]}
                select={{ defaultValue: ticket.assignee?.id ?? '' }}
              />
              <Submit>Save</Submit>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
