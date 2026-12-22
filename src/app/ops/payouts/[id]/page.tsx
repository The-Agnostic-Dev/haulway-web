import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { PageHead } from '@/components/ui';
import { PayoutView } from '@/features/money/payout-view';
import { changePayout } from '@/features/ops/finance-actions';
import { get } from '@/lib/api/client';
import type { PayoutDetail, PayoutStatus } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { ZONE_OF } from '@/lib/dates';

export const metadata = { title: 'Payout' };

type Change = 'hold' | 'release' | 'retry';
const CHANGES: { what: Change; text: string; when: PayoutStatus[] }[] = [
  { what: 'hold', text: 'Hold', when: ['pending', 'processing'] },
  { what: 'release', text: 'Release', when: ['held'] },
  { what: 'retry', text: 'Send again', when: ['failed', 'reversed'] },
];

export default async function OpsPayoutPage(props: PageProps<'/ops/payouts/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const payout = await get<PayoutDetail>(`/v2/ops/payouts/${id}`);
  return (
    <>
      <PageHead title={`Payout to ${payout.payee.name ?? payout.payee.type}`} note={payout.id}>
        {hasRole(user, 'finance') &&
          CHANGES.filter((c) => c.when.includes(payout.status)).map((c) => (
            <DialogForm
              key={c.what}
              quiet
              open={c.text}
              title={`${c.text}?`}
              submit={c.text}
              action={changePayout.bind(null, id, c.what)}
            >
              <Field name="reason" label="Why? (optional)" />
            </DialogForm>
          ))}
      </PageHead>
      <PayoutView payout={payout} zone={ZONE_OF[payout.currency]} />
    </>
  );
}
