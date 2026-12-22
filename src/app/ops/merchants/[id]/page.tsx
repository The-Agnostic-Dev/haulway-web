import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import { DataTable } from '@/components/table';
import { Card, Facts, PageHead, StatusBadge, Stats } from '@/components/ui';
import { adjustWallet, setBilling, setMerchantStatus } from '@/features/ops/actions';
import { AuditList } from '@/features/ops/audit-list';
import { StatusForm } from '@/features/ops/status-form';
import { get } from '@/lib/api/client';
import type { MerchantDetail, MerchantWallet } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_NAME, TIMEZONE, dayAndTime, fullDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money, toInput } from '@/lib/money';

export const metadata = { title: 'Shop' };

export default async function MerchantPage(props: PageProps<'/ops/merchants/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const [shop, wallet] = await Promise.all([
    get<MerchantDetail>(`/v2/ops/merchants/${id}`),
    get<MerchantWallet>(`/v2/ops/merchants/${id}/wallet`),
  ]);
  const zone = TIMEZONE[shop.city];
  const finance = hasRole(user, 'finance');
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {shop.name} <StatusBadge status={shop.status} />
          </span>
        }
        note={`${CITY_NAME[shop.city]}, since ${fullDay(shop.created_at, zone)}`}
      >
        <Link className="button quiet" href={`/ops/orders?merchant=${id}&city=${shop.city}`}>
          Deliveries
        </Link>
        {finance && <BillingForm shop={shop} />}
        {finance && <AdjustForm shop={shop} />}
        {hasRole(user, 'ops') && (
          <StatusForm id={id} name={shop.name} status={shop.status} action={setMerchantStatus} />
        )}
      </PageHead>
      <Stats
        items={[
          { label: 'Can spend', value: money(wallet.available_minor, wallet.currency) },
          { label: 'Set aside', value: money(wallet.held_minor, wallet.currency) },
          { label: 'Next payout', value: money(wallet.next_payout_minor, wallet.currency) },
          { label: 'Cash with riders', value: money(wallet.with_riders_minor, wallet.currency) },
        ]}
      />
      <div className="columns">
        <div className="stack">
          <Card title="Details">
            <Facts
              items={[
                ['Email', shop.contact_email],
                ['Phone', shop.contact_phone],
                ['VAT number', shop.vat_number],
                ['Pays by', words(shop.billing_mode)],
                [
                  'Credit limit',
                  shop.credit_limit_minor > 0
                    ? money(shop.credit_limit_minor, shop.currency)
                    : null,
                ],
              ]}
            />
          </Card>
          <DataTable
            caption="Last wallet lines"
            rows={wallet.recent}
            rowKey={(e) => e.id}
            empty="The wallet was never used."
            columns={[
              { head: 'When', cell: (e) => dayAndTime(e.created_at, zone) },
              { head: 'What', cell: (e) => e.description },
              { head: 'Amount', num: true, cell: (e) => money(e.amount_minor, wallet.currency) },
              {
                head: 'Balance',
                num: true,
                cell: (e) => money(e.balance_after_minor, wallet.currency),
              },
            ]}
          />
        </div>
        <div className="stack">
          <Card title="People">
            <ul>
              {shop.members.map((m) => (
                <li key={m.user_id}>
                  {m.full_name}, {m.role}
                  <div className="muted small">{m.email}</div>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Changes">
            <AuditList entries={shop.audit} zone={zone} />
          </Card>
        </div>
      </div>
    </>
  );
}

function BillingForm({ shop }: { shop: MerchantDetail }) {
  return (
    <DialogForm
      quiet
      open="Billing"
      title="How this shop pays"
      submit="Save"
      action={setBilling.bind(null, shop.id)}
    >
      <SelectField
        name="billing_mode"
        label="Pays by"
        options={[
          { value: 'prepaid', text: 'Wallet, before the delivery' },
          { value: 'invoice', text: 'Invoice, once a month' },
        ]}
        select={{ defaultValue: shop.billing_mode }}
      />
      <Field
        name="credit_limit"
        errorName="credit_limit_minor"
        label={`Credit limit in ${shop.currency}`}
        input={{ inputMode: 'decimal', defaultValue: toInput(shop.credit_limit_minor) }}
      />
    </DialogForm>
  );
}

function AdjustForm({ shop }: { shop: MerchantDetail }) {
  return (
    <DialogForm
      quiet
      open="Correct the wallet"
      title="Correct the wallet"
      submit="Save"
      action={adjustWallet.bind(null, shop.id)}
    >
      <SelectField
        name="direction"
        label="What to do"
        options={[
          { value: 'give', text: 'Add money' },
          { value: 'take', text: 'Take money off' },
        ]}
      />
      <Field
        name="amount"
        errorName="amount_minor"
        label={`Amount in ${shop.currency}`}
        input={{ inputMode: 'decimal', required: true }}
      />
      <Field
        name="reason"
        label="Why?"
        hint="The shop sees this on its statement."
        input={{ required: true, minLength: 5 }}
      />
      <Field name="reference" label="Reference (optional)" />
    </DialogForm>
  );
}
