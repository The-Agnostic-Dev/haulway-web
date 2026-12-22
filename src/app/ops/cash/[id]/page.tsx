import { DataTable } from '@/components/table';
import { Card, PageHead } from '@/components/ui';
import { RemittanceForm } from '@/features/ops/remittance-form';
import { get } from '@/lib/api/client';
import type { RiderCash, RiderDetail } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_CURRENCY, TIMEZONE, dayAndTime } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money } from '@/lib/money';

export const metadata = { title: 'Cash of a rider' };

export default async function RiderCashPage(props: PageProps<'/ops/cash/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const [rider, cash] = await Promise.all([
    get<RiderDetail>(`/v2/ops/riders/${id}`),
    get<RiderCash>(`/v2/ops/riders/${id}/cash`),
  ]);
  const zone = TIMEZONE[rider.city];
  const currency = CITY_CURRENCY[rider.city];
  return (
    <>
      <PageHead
        title={`Cash of ${rider.name}`}
        note={`${money(cash.outstanding_minor, currency)} to hand in`}
      />
      <div className="stack">
        <Card title="To hand in">
          {cash.collections.length === 0 ? (
            <p className="muted">Nothing.</p>
          ) : (
            <RemittanceForm
              riderId={id}
              currency={currency}
              canSave={hasRole(user, 'ops', 'finance')}
              collections={cash.collections.map((c) => ({
                id: c.id,
                code: c.code,
                shop: c.merchant_name,
                at: dayAndTime(c.collected_at, zone),
                amount: c.amount_minor,
              }))}
            />
          )}
        </Card>
        <DataTable
          caption="Handed in before"
          rows={cash.remittances}
          rowKey={(r) => r.id}
          empty="Nothing yet."
          columns={[
            { head: 'When', cell: (r) => dayAndTime(r.created_at, zone) },
            { head: 'How', cell: (r) => words(r.method) },
            { head: 'Note', cell: (r) => r.note },
            { head: 'Expected', num: true, cell: (r) => money(r.expected_minor, r.currency) },
            { head: 'Received', num: true, cell: (r) => money(r.received_minor, r.currency) },
            { head: 'Missing', num: true, cell: (r) => money(r.shortage_minor, r.currency) },
          ]}
        />
      </div>
    </>
  );
}
