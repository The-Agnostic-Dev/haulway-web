import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import type { RateCard } from '@/lib/api/ops-types';
import type { City } from '@/lib/api/types';
import { CITY_CURRENCY } from '@/lib/dates';
import { SERVICE } from '@/lib/labels';
import { toInput } from '@/lib/money';
import { createRateCard } from './setup-actions';

const amount = (minor?: number) => ({
  inputMode: 'decimal' as const,
  required: true,
  defaultValue: minor === undefined ? undefined : toInput(minor),
});

/** Prices are never changed. A new price list takes over from the old one on its first day. */
export function RateCardForm({ city, from }: { city: City; from?: RateCard }) {
  const sizes = from?.size_multipliers ?? { small: 1, medium: 1.25, large: 1.8 };
  return (
    <DialogForm
      quiet={Boolean(from)}
      small={Boolean(from)}
      open={from ? 'New price' : 'New price list'}
      title="New price list"
      submit="Save"
      action={createRateCard}
    >
      <input type="hidden" name="city" value={city} />
      <Field name="name" label="Name" input={{ required: true, defaultValue: from?.name }} />
      <div className="pair">
        <SelectField
          name="service"
          label="Service"
          options={Object.entries(SERVICE).map(([value, text]) => ({ value, text }))}
          select={{ defaultValue: from?.service }}
        />
        <Field name="valid_from" label="From" hint="Empty means now." input={{ type: 'date' }} />
      </div>
      <div className="pair">
        <Field
          name="base"
          errorName="base_minor"
          label={`Start price in ${CITY_CURRENCY[city]}`}
          input={amount(from?.base_minor)}
        />
        <Field
          name="per_km"
          errorName="per_km_minor"
          label="Per km"
          input={amount(from?.per_km_minor)}
        />
      </div>
      <div className="pair">
        <Field
          name="included_km"
          label="Km in the start price"
          input={{
            type: 'number',
            min: 0,
            max: 20,
            step: 0.5,
            defaultValue: from?.included_km ?? 2,
          }}
        />
        <Field
          name="minimum"
          errorName="minimum_minor"
          label="Never less than"
          input={amount(from?.minimum_minor)}
        />
      </div>
      <div className="pair">
        {(['small', 'medium', 'large'] as const).map((size) => (
          <Field
            key={size}
            name={size}
            label={`Times for ${size}`}
            input={{ type: 'number', min: 0.5, max: 5, step: 0.05, defaultValue: sizes[size] }}
          />
        ))}
      </div>
    </DialogForm>
  );
}
