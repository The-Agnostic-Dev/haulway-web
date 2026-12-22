import { Pager } from '@/components/pager';
import { PageHead } from '@/components/ui';
import { PayoutTable } from '@/features/money/payout-table';
import { api } from '@/lib/api/client';
import type { Page, Payout } from '@/lib/api/types';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Payouts' };

export default async function PayoutsPage(props: PageProps<'/m/payouts'>) {
  const params = await readParams(props.searchParams);
  const payouts = await api<Page<Payout>>('/v2/payouts', { query: { cursor: params.cursor } });
  return (
    <>
      <PageHead title="Payouts" note="Cash that riders collected for you, sent to your bank." />
      <PayoutTable rows={payouts.data} base="/m/payouts" />
      <Pager path="/m/payouts" params={params} next={payouts.page.next_cursor} />
    </>
  );
}
