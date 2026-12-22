import Link from 'next/link';
import { ActionForm, Field, Submit } from '@/components/form';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { Card, Notice, PageHead, StatusBadge, Stats } from '@/components/ui';
import { topUp } from '@/features/money/actions';
import { STATEMENT_KINDS } from '@/features/money/kinds';
import { api, get } from '@/lib/api/client';
import type { Page, Payment, StatementEntry, Wallet } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, addDays, dayAndTime, localDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money } from '@/lib/money';
import { readParams, withParams } from '@/lib/url';

export const metadata = { title: 'Wallet' };

export default async function WalletPage(props: PageProps<'/m/wallet'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const { kind, from, to, cursor } = params;
  const [wallet, statement, payments, payment] = await Promise.all([
    get<Wallet>('/v2/wallet'),
    api<Page<StatementEntry>>('/v2/wallet/statement', { query: { kind, from, to, cursor } }),
    api<Page<Payment>>('/v2/payments', { query: { limit: 5 } }),
    params.payment ? get<Payment>(`/v2/payments/${params.payment}`) : undefined,
  ]);
  const zone = TIMEZONE[shop.city];
  const today = localDay(new Date(), zone);
  const file = withParams(
    '/files/wallet/statement.csv',
    {},
    {
      kind,
      from: from ?? addDays(today, -30),
      to: to ?? today,
    },
  );
  return (
    <>
      <PageHead title="Wallet" />
      {payment && <PaymentNotice payment={payment} />}
      <Stats
        items={[
          {
            label: 'You can spend',
            value: money(wallet.available_minor, wallet.currency),
            note: wallet.held_minor > 0 && `${money(wallet.held_minor, wallet.currency)} set aside`,
          },
          {
            label: 'Next payout',
            value: money(wallet.next_payout_minor, wallet.currency),
            note: <Link href="/m/payouts">Payouts</Link>,
          },
          {
            label: 'Cash still with riders',
            value: money(wallet.with_riders_minor, wallet.currency),
            note: 'Paid out after the rider hands it in',
          },
        ]}
      />
      <div className="columns">
        <Card title="Top up">
          <ActionForm action={topUp}>
            <Field
              name="amount"
              errorName="amount_minor"
              label={`Amount in ${wallet.currency}`}
              input={{ inputMode: 'decimal', required: true }}
            />
            <Submit>Go to payment</Submit>
          </ActionForm>
        </Card>
        <Card title="Last payments">
          {payments.data.length === 0 && <p className="muted">None yet.</p>}
          <table>
            <tbody>
              {payments.data.map((p) => (
                <tr key={p.id}>
                  <td>{dayAndTime(p.created_at, zone)}</td>
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="num">{money(p.amount_minor, p.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <div className="between" style={{ margin: '24px 0 12px' }}>
        <h2 style={{ margin: 0 }}>Statement</h2>
        <a href={file}>Download as CSV</a>
      </div>
      <form className="filters">
        <label className="field">
          <span className="label">What</span>
          <select name="kind" defaultValue={kind ?? ''}>
            <option value="">Everything</option>
            {STATEMENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {words(k)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">From</span>
          <input type="date" name="from" defaultValue={from} />
        </label>
        <label className="field">
          <span className="label">To</span>
          <input type="date" name="to" defaultValue={to} />
        </label>
        <button className="button quiet">Show</button>
      </form>
      <DataTable
        rows={statement.data}
        rowKey={(e) => e.id}
        empty="Nothing in this period."
        columns={[
          { head: 'When', cell: (e) => dayAndTime(e.created_at, zone) },
          {
            head: 'What',
            cell: (e) =>
              e.order_id ? (
                <Link href={`/m/orders/${e.order_id}`}>{e.description}</Link>
              ) : (
                e.description
              ),
          },
          { head: 'Amount', num: true, cell: (e) => money(e.amount_minor, wallet.currency) },
          {
            head: 'Balance',
            num: true,
            cell: (e) => money(e.balance_after_minor, wallet.currency),
          },
        ]}
      />
      <Pager path="/m/wallet" params={params} next={statement.page.next_cursor} />
    </>
  );
}

function PaymentNotice({ payment }: { payment: Payment }) {
  const amount = money(payment.amount_minor, payment.currency);
  if (payment.status === 'succeeded') {
    return (
      <p>
        <Notice tone="good">We received {amount}. Thank you.</Notice>
      </p>
    );
  }
  if (payment.status === 'pending') {
    return (
      <p>
        <Notice tone="warn">
          We are waiting to hear about your payment of {amount}. Load this page again in a minute.
        </Notice>
      </p>
    );
  }
  return (
    <p>
      <Notice tone="bad">
        Your payment of {amount} did not go through. {payment.failure_reason}
      </Notice>
    </p>
  );
}
