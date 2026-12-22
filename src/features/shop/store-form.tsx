import { DialogForm } from '@/components/confirm-button';
import { Check, Field } from '@/components/form';
import type { Store } from '@/lib/api/types';
import { saveStore } from './actions';

export function StoreForm({ store }: { store?: Store }) {
  return (
    <DialogForm
      quiet={Boolean(store)}
      small={Boolean(store)}
      open={store ? 'Change' : 'Add a store'}
      title={store ? store.name : 'New store'}
      submit="Save"
      action={saveStore.bind(null, store?.id ?? null)}
    >
      <Field name="name" label="Name" input={{ defaultValue: store?.name, required: true }} />
      <Field
        name="address"
        label="Address"
        input={{ defaultValue: store?.address, required: true }}
      />
      <Field
        name="pin"
        label="Map pin"
        hint="Riders drive to this point. Copy it from your map app."
        input={{
          defaultValue: store && `${store.lat}, ${store.lng}`,
          placeholder: '6.5095, 3.3711',
          required: true,
        }}
      />
      <div className="pair">
        <Field
          name="contact_name"
          label="Contact person"
          input={{ defaultValue: store?.contact_name, required: true }}
        />
        <Field
          name="contact_phone"
          label="Phone"
          input={{ type: 'tel', defaultValue: store?.contact_phone, required: true }}
        />
      </div>
      <div className="pair">
        <Field
          name="opens_at"
          label="Opens"
          input={{ type: 'time', defaultValue: store?.opens_at ?? '08:00', required: true }}
        />
        <Field
          name="closes_at"
          label="Closes"
          input={{ type: 'time', defaultValue: store?.closes_at ?? '19:00', required: true }}
        />
      </div>
      {!store?.is_default && (
        <Check name="is_default" label="Use this store unless I choose another" />
      )}
    </DialogForm>
  );
}
