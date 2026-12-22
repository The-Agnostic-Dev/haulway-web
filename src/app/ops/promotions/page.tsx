import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Check, Field, SelectField } from '@/components/form';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { CITY_OPTIONS } from '@/features/ops/options';
import { createPromotion, switchPromotion } from '@/features/ops/setup-actions';
import { get } from '@/lib/api/client';
import type { Promotion } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_CURRENCY, CITY_NAME, TIMEZONE, fullDay } from '@/lib/dates';
import { fromBps, money } from '@/lib/money';

export const metadata = { title: 'Promo codes' };

/** Codes without a city count in every currency, so their amounts have none. */
const amount = (p: Promotion, minor: number) =>
  p.city ? money(minor, CITY_CURRENCY[p.city]) : (minor / 100).toLocaleString('en-GB');

const worth = (p: Promotion) =>
  [
    p.percent_bps > 0 && fromBps(p.percent_bps),
    p.amount_minor > 0 && amount(p, p.amount_minor),
    p.max_discount_minor && `at most ${amount(p, p.max_discount_minor)}`,
  ]
    .filter(Boolean)
    .join(', ');

export default async function PromotionsPage() {
  const user = await requireStaff();
  const promotions = await get<Promotion[]>('/v2/ops/promotions');
  const canChange = hasRole(user, 'ops', 'finance');
  return (
    <>
      <PageHead title="Promo codes">
        {canChange && (
          <DialogForm
            open="New code"
            title="New promo code"
            submit="Create"
            action={createPromotion}
          >
            <div className="pair">
              <Field
                name="code"
                label="Code"
                input={{ required: true, minLength: 3, maxLength: 20 }}
              />
              <SelectField
                name="city"
                label="City"
                options={[{ value: '', text: 'All cities' }, ...CITY_OPTIONS]}
              />
            </div>
            <Field
              name="description"
              label="What is it for?"
              input={{ required: true, minLength: 3 }}
            />
            <div className="pair">
              <Field
                name="percent"
                errorName="percent_bps"
                label="Percent off"
                input={{ type: 'number', min: 0, max: 100, step: 0.5 }}
              />
              <Field name="amount" errorName="amount_minor" label="Or amount off" />
            </div>
            <div className="pair">
              <Field
                name="max_discount"
                errorName="max_discount_minor"
                label="At most (optional)"
              />
              <Field name="ends_on" errorName="ends_at" label="Ends on" input={{ type: 'date' }} />
            </div>
            <div className="pair">
              <Field
                name="max_redemptions"
                label="Times in total (optional)"
                input={{ type: 'number', min: 1 }}
              />
              <Field
                name="per_merchant_limit"
                label="Times per shop"
                input={{ type: 'number', min: 1, defaultValue: 1 }}
              />
            </div>
            <Check name="first_order_only" label="Only for the first delivery of a shop" />
          </DialogForm>
        )}
      </PageHead>
      <DataTable
        rows={promotions}
        rowKey={(p) => p.id}
        empty="No codes yet."
        columns={[
          {
            head: 'Code',
            cell: (p) => (
              <>
                <strong>{p.code}</strong>
                <div className="muted small">{p.description}</div>
              </>
            ),
          },
          { head: 'City', cell: (p) => (p.city ? CITY_NAME[p.city] : 'All') },
          { head: 'Worth', cell: worth },
          {
            head: 'Until',
            cell: (p) => (p.ends_at ? fullDay(p.ends_at, TIMEZONE[p.city ?? 'lagos']) : 'No end'),
          },
          {
            head: 'Used',
            num: true,
            cell: (p) =>
              p.max_redemptions ? `${p.redemptions} of ${p.max_redemptions}` : p.redemptions,
          },
          { head: 'Given away', num: true, cell: (p) => amount(p, p.discount_given_minor) },
          {
            head: 'Status',
            cell: (p) => (
              <Badge tone={p.is_active ? 'good' : 'neutral'}>{p.is_active ? 'On' : 'Off'}</Badge>
            ),
          },
          {
            head: '',
            cell: (p) =>
              canChange && (
                <ActionButton quiet action={switchPromotion.bind(null, p.id, !p.is_active)}>
                  {p.is_active ? 'Switch off' : 'Switch on'}
                </ActionButton>
              ),
          },
        ]}
      />
    </>
  );
}
