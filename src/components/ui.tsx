import type { ReactNode } from 'react';
import { ORDER_STATUS, PAYOUT_STATUS, TICKET_STATUS, toneOf, words, type Tone } from '@/lib/labels';
import type { OrderStatus, PayoutStatus, TicketStatus } from '@/lib/api/types';

export function PageHead(props: { title: ReactNode; children?: ReactNode; note?: ReactNode }) {
  return (
    <header className="pagehead">
      <div>
        <h1>{props.title}</h1>
        {props.note && <p>{props.note}</p>}
      </div>
      {props.children && <div className="row">{props.children}</div>}
    </header>
  );
}

export function Card(props: { title?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="card">
      {(props.title || props.action) && (
        <div className="between">
          {props.title && <h2>{props.title}</h2>}
          {props.action}
        </div>
      )}
      {props.children}
    </section>
  );
}

export const Badge = ({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) => (
  <span className={`badge ${tone}`}>{children}</span>
);

export const OrderBadge = ({ status }: { status: OrderStatus }) => (
  <Badge tone={ORDER_STATUS[status].tone}>{ORDER_STATUS[status].text}</Badge>
);
export const PayoutBadge = ({ status }: { status: PayoutStatus }) => (
  <Badge tone={PAYOUT_STATUS[status].tone}>{PAYOUT_STATUS[status].text}</Badge>
);
export const TicketBadge = ({ status }: { status: TicketStatus }) => (
  <Badge tone={TICKET_STATUS[status].tone}>{TICKET_STATUS[status].text}</Badge>
);
export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={toneOf(status)}>{words(status)}</Badge>
);

export function Stats({
  items,
}: {
  items: { label: string; value: ReactNode; note?: ReactNode }[];
}) {
  return (
    <dl className="stats">
      {items.map((item) => (
        <div className="card stat" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
          {item.note && <small>{item.note}</small>}
        </div>
      ))}
    </dl>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="facts">
      {items
        .filter(([, value]) => value !== null && value !== undefined && value !== '')
        .map(([name, value]) => (
          <div key={name} style={{ display: 'contents' }}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="card empty">{children}</div>
);

export function Notice(props: { tone?: 'good' | 'warn' | 'bad'; children: ReactNode }) {
  return (
    <div className={`notice ${props.tone ?? ''}`} role={props.tone === 'bad' ? 'alert' : 'status'}>
      {props.children}
    </div>
  );
}
