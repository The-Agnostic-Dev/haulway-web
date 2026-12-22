'use client';

import { useState } from 'react';
import { ActionForm, Field, SelectField, Submit } from '@/components/form';
import type { Currency } from '@/lib/api/types';
import { money, parseMoney, toInput } from '@/lib/money';
import { handInCash } from './finance-actions';

interface Collection {
  id: string;
  code: string;
  shop: string;
  at: string;
  amount: number;
}

export function RemittanceForm(props: {
  riderId: string;
  currency: Currency;
  collections: Collection[];
  canSave: boolean;
}) {
  const [chosen, setChosen] = useState(() => new Set(props.collections.map((c) => c.id)));
  const [typed, setTyped] = useState<string>();
  const expected = props.collections
    .filter((c) => chosen.has(c.id))
    .reduce((sum, c) => sum + c.amount, 0);
  const received = typed === undefined ? expected : parseMoney(typed);
  const missing = received === null ? 0 : expected - received;

  const toggle = (id: string) =>
    setChosen((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <ActionForm action={handInCash.bind(null, props.riderId)} onDone={() => setTyped(undefined)}>
      <table>
        <tbody>
          {props.collections.map((c) => (
            <tr key={c.id}>
              <td>
                <label className="check">
                  <input
                    type="checkbox"
                    name="collection_ids"
                    value={c.id}
                    checked={chosen.has(c.id)}
                    onChange={() => toggle(c.id)}
                  />
                  {c.code}, {c.shop}
                </label>
              </td>
              <td>{c.at}</td>
              <td className="num">{money(c.amount, props.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Expected: <strong>{money(expected, props.currency)}</strong>
        {missing > 0 && (
          <span className="error">
            {' '}
            {money(missing, props.currency)} is missing. The rider owes it.
          </span>
        )}
      </p>
      {props.canSave && (
        <>
          <div className="pair">
            <Field
              name="received"
              errorName="received_minor"
              label={`Received in ${props.currency}`}
              input={{
                inputMode: 'decimal',
                required: true,
                value: typed ?? toInput(expected),
                onChange: (event) => setTyped(event.target.value),
              }}
            />
            <SelectField
              name="method"
              label="How"
              options={[
                { value: 'hub_cash', text: 'Cash at the hub' },
                { value: 'bank_transfer', text: 'Bank transfer' },
              ]}
            />
          </div>
          <Field name="note" label="Note (optional)" />
          <Submit>Save</Submit>
        </>
      )}
    </ActionForm>
  );
}
