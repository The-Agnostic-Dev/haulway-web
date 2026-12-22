import { PageHead } from '@/components/ui';
import { PayoutView } from '@/features/money/payout-view';
import { get } from '@/lib/api/client';
import type { PayoutDetail } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';

export const metadata = { title: 'Payout' };

export default async function PayoutPage(props: PageProps<'/m/payouts/[id]'>) {
  const [{ id }, { shop }] = await Promise.all([props.params, requireMerchant()]);
  const payout = await get<PayoutDetail>(`/v2/payouts/${id}`);
  return (
    <>
      <PageHead title="Payout">
        <a className="button quiet" href={`/files/payouts/${id}/lines.csv`}>
          Download as CSV
        </a>
      </PageHead>
      <PayoutView payout={payout} zone={TIMEZONE[shop.city]} />
    </>
  );
}
