import { ActionForm, Check, Field, SelectField, Submit } from '@/components/form';
import { Card, PageHead } from '@/components/ui';
import { saveBusiness, saveNotices } from '@/features/shop/actions';
import { NOTICES } from '@/features/shop/notices';
import { get } from '@/lib/api/client';
import type { Merchant, NotificationPreferences } from '@/lib/api/types';
import { atLeast, requireMerchant } from '@/lib/auth';
import { LOCALES, LOCALE_NAME } from '@/lib/i18n/messages';
import { toInput } from '@/lib/money';

export const metadata = { title: 'Business settings' };

export default async function SettingsPage() {
  const { shop } = await requireMerchant();
  const [merchant, notices] = await Promise.all([
    get<Merchant>('/v2/merchant'),
    get<NotificationPreferences>('/v2/merchant/notification-preferences'),
  ]);
  const { settings } = merchant;
  const canChange = atLeast(shop.role, 'manager');
  return (
    <>
      <PageHead
        title="Business settings"
        note={!canChange && 'Only owners and managers can change these.'}
      />
      <div className="stack">
        <Card title="Your business">
          <ActionForm action={saveBusiness} done="Saved.">
            <fieldset disabled={!canChange} className="form plain">
              <div className="pair">
                <Field
                  name="name"
                  label="Name"
                  input={{ defaultValue: merchant.name, required: true }}
                />
                <Field
                  name="vat_number"
                  label="VAT number (optional)"
                  input={{ defaultValue: merchant.vat_number ?? '' }}
                />
              </div>
              <div className="pair">
                <Field
                  name="contact_email"
                  label="Email"
                  input={{ type: 'email', defaultValue: merchant.contact_email, required: true }}
                />
                <Field
                  name="contact_phone"
                  label="Phone"
                  input={{ type: 'tel', defaultValue: merchant.contact_phone, required: true }}
                />
              </div>
              <div className="pair">
                <SelectField
                  name="locale"
                  label="Language of messages to your customers"
                  options={LOCALES.map((l) => ({ value: l, text: LOCALE_NAME[l] }))}
                  select={{ defaultValue: merchant.locale }}
                />
                <SelectField
                  name="default_package_size"
                  label="Usual parcel size"
                  options={[
                    { value: 'small', text: 'Small' },
                    { value: 'medium', text: 'Medium' },
                    { value: 'large', text: 'Large' },
                  ]}
                  select={{ defaultValue: settings.default_package_size }}
                />
              </div>
              <div className="pair">
                <SelectField
                  name="return_policy"
                  label="When we cannot hand over a parcel"
                  options={[
                    { value: 'return', text: 'Bring it back to the store' },
                    { value: 'hold_at_hub', text: 'Keep it at a Haulway hub' },
                  ]}
                  select={{ defaultValue: settings.return_policy }}
                />
                <Field
                  name="low_balance"
                  errorName="low_balance"
                  label={`Tell me when the wallet is below (${merchant.currency})`}
                  input={{
                    inputMode: 'decimal',
                    defaultValue: toInput(settings.low_balance_minor),
                  }}
                />
              </div>
              <Check
                name="auto_dispatch"
                label="Look for a rider as soon as a delivery is booked"
                defaultChecked={settings.auto_dispatch}
              />
              <Check
                name="sms_recipient"
                label="Send the recipient a text message with the tracking link"
                defaultChecked={settings.sms_recipient}
              />
              <Submit>Save</Submit>
            </fieldset>
          </ActionForm>
        </Card>
        <Card title="Email us when">
          <ActionForm action={saveNotices} done="Saved.">
            {NOTICES.map((n) => (
              <Check key={n.key} name={n.key} label={n.text} defaultChecked={notices[n.key]} />
            ))}
            <Submit>Save</Submit>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
