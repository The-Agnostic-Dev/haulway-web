import Link from 'next/link';
import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { PayoutTable } from '@/features/money/payout-table';
import { api } from '@/lib/api/client';
import type { Page, Payout } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { PAYOUT_STATUS } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Payouts' };

export default async function OpsPayoutsPage(props: PageProps<'/ops/payouts'>) {
  const [params, user] = await Promise.all([
    readParams(props.searchParams),
    requireStaff(),
  ]);
  const { status, currency, payee_type, day, cursor } = params;
  const payouts = await api<Page<Payout>>('/v2/ops/payouts', {
    query: { status, currency, payee_type, cursor },
  });
  return (
    <>
      <PageHead title="Payouts" />
      <FilterForm
        params={params}
        filters={[
          {
            name: 'status',
            label: 'Status',
            options: Object.entries(PAYOUT_STATUS).map(([value, { text }]) => ({ value, text })),
          },
          {
            name: 'currency',
            label: 'Currency',
            options: ['NGN', 'GHS', 'KES'].map((c) => ({ value: c, text: c })),
          },
          {
            name: 'day',
            label: 'Day',
            type: 'date',
          },
          {
            name: 'payee_type',
            label: 'To',
            options: [
              { value: 'merchant', text: 'Shops' },
              { value: 'rider', text: 'Riders' },
            ],
          },
        ]}
      />
      {hasRole(user, 'finance') && currency && day && (
        <p>
          <Link
            className="button"
            href={`/files/ops/payouts/batch?currency=${currency}&day=${day}`}
          >
            Download payouts CSV
          </Link>
        </p>
      )}
      <PayoutTable showPayee rows={payouts.data} base="/ops/payouts" />
      <Pager path="/ops/payouts" params={params} next={payouts.page.next_cursor} />
    </>
  );
}
