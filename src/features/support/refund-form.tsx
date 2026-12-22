import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import type { OrderDetail } from '@/lib/api/types';
import { money, toInput } from '@/lib/money';
import { askRefund } from './actions';

export function RefundForm({ order, limit }: { order: OrderDetail; limit: number }) {
  return (
    <DialogForm
      quiet
      open="Refund"
      title={`Refund ${order.code}`}
      submit="Ask for the refund"
      action={askRefund.bind(null, order.id)}
    >
      <Field
        name="amount"
        errorName="amount_minor"
        label={`Amount in ${order.currency}`}
        hint={`At most ${money(limit, order.currency)}`}
        input={{ inputMode: 'decimal', defaultValue: toInput(limit), required: true }}
      />
      <SelectField
        name="destination"
        label="Where to"
        options={[
          { value: 'wallet', text: 'The wallet of the shop' },
          ...(order.payment_method === 'card'
            ? [{ value: 'source', text: 'Back to the card' }]
            : []),
        ]}
      />
      <Field name="reason" label="Why?" input={{ required: true, minLength: 3 }} />
    </DialogForm>
  );
}
