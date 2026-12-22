import Link from 'next/link';
import { DataTable } from '@/components/table';
import { Badge, TicketBadge } from '@/components/ui';
import type { Ticket } from '@/lib/api/types';
import { dayAndTime } from '@/lib/dates';
import { words } from '@/lib/labels';

const answerBefore = (t: Ticket) =>
  t.first_responded_at ? t.resolve_due_at : t.first_response_due_at;

export function TicketTable(props: {
  rows: Ticket[];
  base: string;
  zone: string;
  staff?: boolean;
}) {
  return (
    <DataTable
      rows={props.rows}
      rowKey={(t) => t.id}
      empty="No tickets."
      columns={[
        { head: 'No.', cell: (t) => `#${t.number}` },
        {
          head: 'Subject',
          cell: (t) => (
            <>
              <Link href={`${props.base}/${t.id}`}>{t.subject}</Link>
              <div className="muted small">
                {[words(t.category), t.order?.code].filter(Boolean).join(', ')}
              </div>
            </>
          ),
        },
        { head: 'Status', cell: (t) => <TicketBadge status={t.status} /> },
        ...(props.staff
          ? [
              { head: 'Shop', cell: (t: Ticket) => t.merchant?.name },
              {
                head: 'Priority',
                cell: (t: Ticket) => (
                  <Badge
                    tone={
                      t.priority === 'urgent' ? 'bad' : t.priority === 'high' ? 'warn' : 'neutral'
                    }
                  >
                    {words(t.priority)}
                  </Badge>
                ),
              },
              { head: 'With', cell: (t: Ticket) => t.assignee?.name ?? 'Nobody' },
              {
                head: 'Before',
                cell: (t: Ticket) => (
                  <span className="row">
                    {dayAndTime(answerBefore(t), props.zone)}
                    {t.is_overdue && <Badge tone="bad">Late</Badge>}
                  </span>
                ),
              },
            ]
          : [{ head: 'Updated', cell: (t: Ticket) => dayAndTime(t.updated_at, props.zone) }]),
      ]}
    />
  );
}
