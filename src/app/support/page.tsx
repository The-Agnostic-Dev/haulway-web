import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { PageHead, Stats } from '@/components/ui';
import { CATEGORIES } from '@/features/support/categories';
import { TicketTable } from '@/features/support/ticket-table';
import { api, get } from '@/lib/api/client';
import type { Agent, SupportStats } from '@/lib/api/ops-types';
import type { Page, Ticket } from '@/lib/api/types';
import { TIMEZONE } from '@/lib/dates';
import { TICKET_STATUS } from '@/lib/labels';
import { percent } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Tickets' };

export default async function TicketsPage(props: PageProps<'/support'>) {
  const params = await readParams(props.searchParams);
  const { q, category, cursor } = params;
  const [tickets, stats, agents] = await Promise.all([
    api<Page<Ticket>>('/v2/support/tickets', {
      query: {
        q,
        category,
        cursor,
        status: params.status ?? 'open,waiting_internal',
        assignee_id: params.with,
        overdue: params.late,
      },
    }),
    get<SupportStats>('/v2/support/stats'),
    get<Agent[]>('/v2/support/agents'),
  ]);
  return (
    <>
      <PageHead title="Tickets" />
      <Stats
        items={[
          { label: 'New in 30 days', value: stats.opened, note: `${stats.resolved} resolved` },
          {
            label: 'Answered in time',
            value: percent(stats.due_answers ? stats.answered_in_time / stats.due_answers : null),
          },
          {
            label: 'Usual time to answer',
            value:
              stats.median_response_minutes === null
                ? 'n/a'
                : `${Math.round(stats.median_response_minutes)} min`,
          },
        ]}
      />
      <FilterForm
        params={params}
        filters={[
          { name: 'q', label: 'Search', placeholder: 'Subject or number' },
          {
            name: 'status',
            label: 'Status',
            options: Object.entries(TICKET_STATUS).map(([value, { text }]) => ({ value, text })),
          },
          { name: 'category', label: 'About', options: CATEGORIES },
          {
            name: 'with',
            label: 'With',
            options: agents.map((a) => ({ value: a.id, text: `${a.name} (${a.open_tickets})` })),
          },
          { name: 'late', label: 'Late', options: [{ value: 'true', text: 'Only late' }] },
        ]}
      />
      <TicketTable staff rows={tickets.data} base="/support/tickets" zone={TIMEZONE.lagos} />
      <Pager path="/support" params={params} next={tickets.page.next_cursor} />
    </>
  );
}
