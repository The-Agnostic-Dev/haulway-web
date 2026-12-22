import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField, TextArea } from '@/components/form';
import type { Currency } from '@/lib/api/types';
import { toInput } from '@/lib/money';
import { openClaim } from './actions';

export function ClaimForm(props: { orderId: string; currency: Currency; declared: number }) {
  return (
    <DialogForm
      quiet
      open="Something is wrong"
      title="Make a claim"
      submit="Send claim"
      action={openClaim.bind(null, props.orderId)}
    >
      <SelectField
        name="kind"
        label="What happened"
        options={[
          { value: 'damaged', text: 'Damaged' },
          { value: 'missing_items', text: 'Something is missing' },
          { value: 'lost', text: 'Lost' },
        ]}
      />
      <TextArea
        name="description"
        label="Tell us more"
        textarea={{ required: true, minLength: 10 }}
      />
      <Field
        name="amount"
        errorName="claimed_minor"
        label={`Amount in ${props.currency}`}
        input={{
          inputMode: 'decimal',
          required: true,
          defaultValue: props.declared ? toInput(props.declared) : undefined,
        }}
      />
    </DialogForm>
  );
}
