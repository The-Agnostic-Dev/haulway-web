import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { addBankAccount, makePrimary, removeBankAccount } from '@/features/money/actions';
import { get } from '@/lib/api/client';
import type { Bank, BankAccount } from '@/lib/api/types';
import { atLeast, requireMerchant } from '@/lib/auth';

export const metadata = { title: 'Bank account' };

export default async function BankPage() {
  const { shop } = await requireMerchant();
  const [accounts, banks] = await Promise.all([
    get<BankAccount[]>('/v2/bank-accounts'),
    get<Bank[]>('/v2/banks', { currency: shop.currency }),
  ]);
  const isOwner = atLeast(shop.role, 'owner');
  return (
    <>
      <PageHead
        title="Bank account"
        note={
          isOwner
            ? 'We send the cash that riders collect for you here.'
            : 'Only the owner can change where the money goes.'
        }
      >
        {isOwner && (
          <DialogForm
            open="Add an account"
            title="Add an account"
            submit="Add"
            action={addBankAccount}
          >
            <SelectField
              name="bank_code"
              label="Bank"
              options={banks.map((b) => ({ value: b.code, text: b.name }))}
            />
            <Field
              name="account_number"
              label="Account number"
              input={{ inputMode: 'numeric', autoComplete: 'off', required: true }}
            />
            <Field
              name="account_name"
              label="Name on the account"
              hint="It must match the name of your business."
              input={{ defaultValue: shop.name, required: true }}
            />
          </DialogForm>
        )}
      </PageHead>
      <DataTable
        rows={accounts}
        rowKey={(a) => a.id}
        empty="Add an account, or we cannot pay you."
        columns={[
          { head: 'Bank', cell: (a) => a.bank_name },
          { head: 'Account', cell: (a) => `Ends in ${a.account_last4}` },
          { head: 'Name', cell: (a) => a.account_name },
          {
            head: 'Status',
            cell: (a) => (
              <span className="row">
                {a.is_primary && <Badge tone="info">In use</Badge>}
                <Badge tone={a.verified ? 'good' : 'warn'}>
                  {a.verified ? 'Checked' : 'We are checking it'}
                </Badge>
              </span>
            ),
          },
          {
            head: '',
            cell: (a) =>
              isOwner &&
              !a.is_primary && (
                <span className="row">
                  {a.verified && (
                    <ActionButton quiet action={makePrimary.bind(null, a.id)}>
                      Use this one
                    </ActionButton>
                  )}
                  <ActionButton quiet action={removeBankAccount.bind(null, a.id)}>
                    Remove
                  </ActionButton>
                </span>
              ),
          },
        ]}
      />
    </>
  );
}
