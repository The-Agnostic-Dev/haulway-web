import { ActionButton } from '@/components/action-button';
import { DataTable } from '@/components/table';
import { PageHead } from '@/components/ui';
import { verifyAccount } from '@/features/ops/finance-actions';
import { get } from '@/lib/api/client';
import type { UnverifiedAccount } from '@/lib/api/ops-types';
import { requireStaff } from '@/lib/auth';

export const metadata = { title: 'Bank accounts' };

export default async function BankAccountsPage() {
  await requireStaff('finance');
  const accounts = await get<UnverifiedAccount[]>('/v2/ops/bank-accounts/unverified');
  return (
    <>
      <PageHead
        title="Bank accounts to check"
        note="The name on the account must match the shop or the rider."
      />
      <DataTable
        rows={accounts}
        rowKey={(a) => a.id}
        empty="Nothing to check."
        columns={[
          { head: 'Owner', cell: (a) => a.owner.name },
          { head: 'Name on the account', cell: (a) => a.account_name },
          { head: 'Bank', cell: (a) => `${a.bank_name}, ends in ${a.account_last4}` },
          {
            head: '',
            cell: (a) => (
              <ActionButton action={verifyAccount.bind(null, a.id)}>The names match</ActionButton>
            ),
          },
        ]}
      />
    </>
  );
}
