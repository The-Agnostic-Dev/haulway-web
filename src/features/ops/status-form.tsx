import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import type { FormState } from '@/lib/form';

type SetStatus = (
  id: string,
  status: 'active' | 'suspended',
  state: FormState,
  form: FormData,
) => Promise<FormState>;

/** Approves, suspends or lets back in a shop or a rider. */
export function StatusForm(props: { id: string; name: string; status: string; action: SetStatus }) {
  const suspend = props.status === 'active';
  const word = suspend ? 'Suspend' : props.status === 'pending' ? 'Approve' : 'Let back in';
  return (
    <DialogForm
      danger={suspend}
      open={word}
      title={`${word}: ${props.name}`}
      submit={word}
      action={props.action.bind(null, props.id, suspend ? 'suspended' : 'active')}
    >
      <Field
        name="reason"
        label={suspend ? 'Why?' : 'Note (optional)'}
        input={{ required: suspend, minLength: suspend ? 2 : undefined }}
      />
    </DialogForm>
  );
}
