import { DialogForm } from '@/components/confirm-button';
import { SelectField, TextArea } from '@/components/form';
import type { City } from '@/lib/api/types';
import { CITIES, CITY_NAME } from '@/lib/dates';
import { words } from '@/lib/labels';
import { reportIncident } from './actions';

const KINDS = ['accident', 'theft', 'damage', 'conduct', 'fraud', 'vehicle', 'other'];

export function IncidentForm(props: { city: City; orderId?: string; riderId?: string | null }) {
  const options = (values: string[]) => values.map((v) => ({ value: v, text: words(v) }));
  return (
    <DialogForm
      quiet
      open="Report an incident"
      title="Report an incident"
      submit="Save"
      action={reportIncident}
    >
      {props.orderId && <input type="hidden" name="order_id" value={props.orderId} />}
      {props.riderId && <input type="hidden" name="rider_id" value={props.riderId} />}
      {props.orderId || props.riderId ? (
        <input type="hidden" name="city" value={props.city} />
      ) : (
        <SelectField
          name="city"
          label="City"
          options={CITIES.map((c) => ({ value: c, text: CITY_NAME[c] }))}
          select={{ defaultValue: props.city }}
        />
      )}
      <SelectField name="kind" label="What" options={options(KINDS)} />
      <SelectField name="severity" label="How bad" options={options(['low', 'medium', 'high'])} />
      <TextArea
        name="description"
        label="What happened"
        textarea={{ required: true, minLength: 5 }}
      />
    </DialogForm>
  );
}
