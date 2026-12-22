import { ActionForm, Check, Submit, TextArea } from '@/components/form';
import type { TicketDetail } from '@/lib/api/types';
import { dayAndTime } from '@/lib/dates';
import { reply } from './actions';

export function Conversation(props: { ticket: TicketDetail; zone: string; staff?: boolean }) {
  const { ticket } = props;
  return (
    <div className="stack">
      {ticket.messages.map((m) => (
        <article
          key={m.id}
          className={['message', m.author.type, m.is_internal && 'internal']
            .filter(Boolean)
            .join(' ')}
        >
          <div className="between small">
            <strong>{m.author.name ?? 'Haulway'}</strong>
            <span className="muted">
              {m.is_internal && 'Only for colleagues, '}
              {dayAndTime(m.created_at, props.zone)}
            </span>
          </div>
          <div>{m.body}</div>
        </article>
      ))}
      {ticket.status === 'closed' ? (
        <p className="muted">This ticket is closed. Open a new one if you need more help.</p>
      ) : (
        <ActionForm action={reply.bind(null, ticket.id)} resetOnDone>
          <TextArea name="body" label="Your answer" textarea={{ required: true, rows: 4 }} />
          {props.staff && <Check name="internal" label="Only for colleagues" />}
          <Submit>Send</Submit>
        </ActionForm>
      )}
    </div>
  );
}
