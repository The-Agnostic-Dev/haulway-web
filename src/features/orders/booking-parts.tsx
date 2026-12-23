'use client';

import { useId, type ReactNode } from 'react';
import { Card } from '@/components/ui';
import type {
  City,
  Currency,
  CustomerDetail,
  PackageSize,
  Service,
  Slot,
  Store,
} from '@/lib/api/types';
import { TIMEZONE, clockTime, plainShortDay } from '@/lib/dates';
import { SERVICE } from '@/lib/labels';
import { slotsByDay, type Area, type Draft, type DraftErrors } from './booking';

export interface PartProps {
  draft: Draft;
  errors: DraftErrors;
  change: (values: Partial<Draft>) => void;
}

const SIZES: { value: PackageSize; text: string }[] = [
  { value: 'small', text: 'Small, fits in a backpack' },
  { value: 'medium', text: 'Medium, fits on a motorbike' },
  { value: 'large', text: 'Large, needs a car or van' },
];

type TextName = Exclude<keyof Draft, 'service' | 'package_size' | 'payment_method'>;

function TextInput(
  props: PartProps & {
    name: TextName;
    label: string;
    hint?: ReactNode;
    type?: string;
    placeholder?: string;
  },
) {
  const id = useId();
  const error = props.errors[props.name];
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type={props.type}
        value={props.draft[props.name]}
        placeholder={props.placeholder}
        aria-invalid={error ? true : undefined}
        onChange={(event) => props.change({ [props.name]: event.target.value })}
      />
      {error ? <span className="error">{error}</span> : <span className="hint">{props.hint}</span>}
    </div>
  );
}

export function SlotPick(props: {
  slots: Slot[];
  zone: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  error?: string;
}) {
  return (
    <>
      <select
        name={props.name}
        value={props.value}
        defaultValue={props.defaultValue}
        aria-invalid={props.error ? true : undefined}
        onChange={(event) => props.onChange?.(event.target.value)}
      >
        <option value="">Choose</option>
        {[...slotsByDay(props.slots)].map(([day, slots]) => (
          <optgroup key={day} label={plainShortDay(day)}>
            {slots.map((slot) => (
              <option key={slot.starts_at} value={slot.starts_at}>
                {clockTime(slot.starts_at, props.zone)} to {clockTime(slot.ends_at, props.zone)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {props.error && <span className="error">{props.error}</span>}
    </>
  );
}

export function RecipientPart(props: PartProps & { areas: Area[]; customer?: CustomerDetail }) {
  const { draft, errors, change } = props;
  const known = props.customer?.addresses ?? [];
  return (
    <Card title="Who gets it">
      <div className="form">
        <div className="pair">
          <TextInput {...props} name="recipient_name" label="Name" />
          <TextInput {...props} name="recipient_phone" label="Phone" type="tel" />
        </div>
        {known.length > 1 && (
          <label className="field">
            <span className="label">Used before</span>
            <select
              onChange={(event) => {
                const address = known.find((a) => a.id === event.target.value);
                if (address) {
                  change({
                    address: address.address,
                    pin: `${address.lat}, ${address.lng}`,
                    note: address.note ?? '',
                  });
                }
              }}
            >
              {known.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.address}
                </option>
              ))}
            </select>
          </label>
        )}
        <TextInput {...props} name="address" label="Address" />
        <div className="pair">
          <label className="field">
            <span className="label">Area</span>
            <select
              value={draft.area}
              aria-invalid={errors.area ? true : undefined}
              onChange={(event) => change({ area: event.target.value, pin: '' })}
            >
              <option value="">Choose</option>
              {props.areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {errors.area && <span className="error">{errors.area}</span>}
          </label>
          <TextInput
            {...props}
            name="pin"
            label="Map pin (optional)"
            placeholder="6.5095, 3.3711"
            hint="More exact than the area. Copy it from your map app."
          />
        </div>
        <TextInput {...props} name="note" label="Note for the rider (optional)" />
      </div>
    </Card>
  );
}

export function ParcelPart(props: PartProps) {
  return (
    <Card title="The parcel">
      <div className="form">
        <div className="field">
          <span className="label">Size</span>
          {SIZES.map((size) => (
            <label className="check" key={size.value}>
              <input
                type="radio"
                name="package_size"
                checked={props.draft.package_size === size.value}
                onChange={() => props.change({ package_size: size.value })}
              />
              {size.text}
            </label>
          ))}
        </div>
        <div className="pair">
          <TextInput {...props} name="package_note" label="What is in it (optional)" />
          <TextInput
            {...props}
            name="declared_value"
            label="Value (optional)"
            hint="The most you can claim when it gets lost."
          />
        </div>
        <TextInput {...props} name="merchant_reference" label="Your order number (optional)" />
      </div>
    </Card>
  );
}

export function ServicePart(props: PartProps & { stores: Store[]; slots: Slot[]; city: City }) {
  const { draft, change } = props;
  const services = (Object.keys(SERVICE) as Service[]).filter(
    (s) => s !== 'scheduled' || props.slots.length > 0,
  );
  return (
    <Card title="Pickup">
      <div className="form">
        <label className="field">
          <span className="label">Store</span>
          <select value={draft.store_id} onChange={(e) => change({ store_id: e.target.value })}>
            {props.stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}, {store.address}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">Service</span>
          <select
            value={draft.service}
            onChange={(e) => change({ service: e.target.value as Service })}
          >
            {services.map((s) => (
              <option key={s} value={s}>
                {SERVICE[s]}
              </option>
            ))}
          </select>
        </label>
        {draft.service === 'scheduled' && (
          <label className="field">
            <span className="label">Pickup time</span>
            <SlotPick
              slots={props.slots}
              zone={TIMEZONE.lagos}
              value={draft.scheduled_for}
              onChange={(scheduled_for) => change({ scheduled_for })}
              error={props.errors.scheduled_for}
            />
          </label>
        )}
      </div>
    </Card>
  );
}

export function MoneyPart(
  props: PartProps & { payment: { invoice: boolean; card: boolean }; currency: Currency },
) {
  const methods: { value: Draft['payment_method']; text: string }[] = [
    ...(props.payment.invoice
      ? [{ value: 'invoice' as const, text: 'On the monthly invoice' }]
      : []),
    { value: 'wallet', text: 'From the wallet' },
    ...(props.payment.card ? [{ value: 'card' as const, text: 'By card, now' }] : []),
  ];
  return (
    <Card title="Money">
      <div className="form">
        <div className="pair">
          <TextInput
            {...props}
            name="cod"
            label={`Cash to collect in ${props.currency} (optional)`}
            hint="The rider collects it and we pay it out to you."
          />
          <TextInput {...props} name="promo_code" label="Promo code (optional)" />
        </div>
        <label className="field">
          <span className="label">Pay the delivery</span>
          <select
            value={props.draft.payment_method}
            onChange={(e) =>
              props.change({ payment_method: e.target.value as Draft['payment_method'] })
            }
          >
            {methods.map((m) => (
              <option key={m.value} value={m.value}>
                {m.text}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Card>
  );
}
