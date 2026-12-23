import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { PayoutTable } from '@/features/money/payout-table';
import { api } from '@/lib/api/client';
import type { Currency, Page, Payout } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { localDay, ZONE_OF } from '@/lib/dates';
import { PAYOUT_STATUS } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Payouts' };

const CURRENCIES: Currency[] = ['NGN', 'GHS', 'KES'];

export default async function OpsPayoutsPage(props: PageProps<'/ops/payouts'>) {
  const user = await requireStaff();
  const params = await readParams(props.searchParams);
  const { status, currency, payee_type, cursor } = params;
  const canDownload = hasRole(user, 'finance');
  const batchCurrency = CURRENCIES.find((c) => c === params.batch_currency) ?? 'NGN';
  const batchDay = params.batch_day || localDay(new Date(), ZONE_OF[batchCurrency]);
  const filterParams = canDownload
    ? { ...params, batch_currency: batchCurrency, batch_day: batchDay }
    : params;
  const payouts = await api<Page<Payout>>('/v2/ops/payouts', {
    query: { status, currency, payee_type, cursor },
  });
  return (
    <>
      <PageHead title="Payouts">
        {canDownload && (
          <a
            className="button"
            href={`/files/ops/payouts/${batchCurrency}/${batchDay}.csv`}
          >
            Download CSV
          </a>
        )}
      </PageHead>
      <FilterForm
        params={filterParams}
        filters={[
          {
            name: 'status',
            label: 'Status',
            options: Object.entries(PAYOUT_STATUS).map(([value, { text }]) => ({ value, text })),
          },
          {
            name: 'currency',
            label: 'Currency',
            options: CURRENCIES.map((c) => ({ value: c, text: c })),
          },
          {
            name: 'payee_type',
            label: 'To',
            options: [
              { value: 'merchant', text: 'Shops' },
              { value: 'rider', text: 'Riders' },
            ],
          },
          ...(canDownload
            ? [
                {
                  name: 'batch_currency',
                  label: 'Batch currency',
                  options: CURRENCIES.map((c) => ({ value: c, text: c })),
                },
                { name: 'batch_day', label: 'Batch day', type: 'date' as const },
              ]
            : []),
        ]}
      />
      <PayoutTable showPayee rows={payouts.data} base="/ops/payouts" />
      <Pager path="/ops/payouts" params={params} next={payouts.page.next_cursor} />
    </>
  );
}
