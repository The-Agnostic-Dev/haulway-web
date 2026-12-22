'use client';

import { useEffect, useState } from 'react';
import { Notice } from '@/components/ui';
import type { Quote } from '@/lib/api/types';
import { distance } from '@/lib/labels';
import { money } from '@/lib/money';
import type { Draft } from './booking';

/** Seconds left, checked every second while a quote is on the screen. */
function useSecondsLeft(until: string | undefined): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!until) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [until]);
  if (!until || now === null) return null;
  return Math.max(0, Math.floor((new Date(until).getTime() - now) / 1_000));
}

export function QuoteBox(props: {
  quote?: Quote;
  busy: boolean;
  method: Draft['payment_method'];
  available: number;
  onPrice: () => void;
  onBook: () => void;
}) {
  const { quote, busy } = props;
  const left = useSecondsLeft(quote?.expires_at);
  if (!quote || left === 0) {
    return (
      <div className="stack">
        <p className="muted">
          {quote ? 'This price has run out.' : 'Fill in where it goes, and we work out the price.'}
        </p>
        <button className="button" onClick={props.onPrice} disabled={busy}>
          {busy ? 'One moment' : 'Show the price'}
        </button>
      </div>
    );
  }
  const short = props.method === 'wallet' && quote.total_minor > props.available;
  return (
    <div className="stack">
      <table>
        <tbody>
          {quote.lines.map((line, i) => (
            <tr key={i}>
              <td>{line.label}</td>
              <td className="num">{money(line.amount_minor, quote.currency)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Total</th>
            <td className="num">
              <strong>{money(quote.total_minor, quote.currency)}</strong>
            </td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">
        {distance(quote.distance_m)}, about {quote.estimated_minutes} minutes. VAT is included.
        {left !== null && left < 300 && ` This price is good for ${Math.ceil(left / 60)} more min.`}
      </p>
      {short && (
        <Notice tone="warn">
          Your wallet has {money(props.available, quote.currency)} left.{' '}
          <a href="/m/wallet">Top up</a>
        </Notice>
      )}
      <button className="button" onClick={props.onBook} disabled={busy || short}>
        {busy ? 'One moment' : props.method === 'card' ? 'Book and pay' : 'Book'}
      </button>
    </div>
  );
}
