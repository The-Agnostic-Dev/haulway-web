import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import {
  createEndpoint,
  createKey,
  removeEndpoint,
  revokeKey,
  switchEndpoint,
} from '@/features/shop/developer-actions';
import { EVENTS, SCOPES } from '@/features/shop/developer-options';
import { get } from '@/lib/api/client';
import type { ApiKey, WebhookEndpoint } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';

export const metadata = { title: 'Developers' };

export default async function DevelopersPage() {
  const { shop } = await requireMerchant();
  const [keys, endpoints] = await Promise.all([
    get<ApiKey[]>('/v2/api-keys'),
    get<WebhookEndpoint[]>('/v2/webhooks'),
  ]);
  const zone = TIMEZONE[shop.city];
  return (
    <>
      <PageHead title="API keys" note="For your own shop software.">
        <DialogForm stayOpen open="New key" title="New API key" submit="Create" action={createKey}>
          <Field name="label" label="What is it for?" input={{ required: true }} />
          <fieldset className="field">
            <legend className="label">It may</legend>
            {SCOPES.map((s) => (
              <label className="check" key={s.value}>
                <input
                  type="checkbox"
                  name="scopes"
                  value={s.value}
                  defaultChecked={s.value.startsWith('orders:')}
                />
                {s.text}
              </label>
            ))}
          </fieldset>
        </DialogForm>
      </PageHead>
      <DataTable
        rows={keys}
        rowKey={(k) => k.id}
        empty="No keys yet."
        columns={[
          { head: 'For', cell: (k) => k.label },
          { head: 'Starts with', cell: (k) => <code>{k.prefix}</code> },
          { head: 'May', cell: (k) => k.scopes.join(', ') },
          {
            head: 'Last used',
            cell: (k) => (k.last_used_at ? dayAndTime(k.last_used_at, zone) : 'Never'),
          },
          {
            head: '',
            cell: (k) =>
              k.revoked_at ? (
                <Badge>Switched off</Badge>
              ) : (
                <ActionButton quiet action={revokeKey.bind(null, k.id)}>
                  Switch off
                </ActionButton>
              ),
          },
        ]}
      />
      <div style={{ height: 32 }} />
      <PageHead title="Webhooks" note="We call your server when something happens.">
        <DialogForm
          stayOpen
          open="New webhook"
          title="New webhook"
          submit="Create"
          action={createEndpoint}
        >
          <Field
            name="url"
            label="Address"
            input={{ type: 'url', placeholder: 'https://', required: true }}
          />
          <fieldset className="field">
            <legend className="label">Tell us which events. None means all of them.</legend>
            {EVENTS.map((event) => (
              <label className="check" key={event}>
                <input type="checkbox" name="events" value={event} />
                <code>{event}</code>
              </label>
            ))}
          </fieldset>
        </DialogForm>
      </PageHead>
      <DataTable
        rows={endpoints}
        rowKey={(e) => e.id}
        empty="No webhooks yet."
        columns={[
          { head: 'Address', cell: (e) => <Link href={`/m/developers/${e.id}`}>{e.url}</Link> },
          { head: 'Events', cell: (e) => (e.events.includes('*') ? 'All' : e.events.join(', ')) },
          {
            head: 'Status',
            cell: (e) => (
              <Badge tone={e.is_active ? 'good' : 'bad'}>
                {e.is_active ? 'On' : e.disabled_at ? 'Off after too many failures' : 'Off'}
              </Badge>
            ),
          },
          {
            head: '',
            cell: (e) => (
              <span className="row">
                <ActionButton quiet action={switchEndpoint.bind(null, e.id, !e.is_active)}>
                  {e.is_active ? 'Switch off' : 'Switch on'}
                </ActionButton>
                <ActionButton quiet action={removeEndpoint.bind(null, e.id)}>
                  Remove
                </ActionButton>
              </span>
            ),
          },
        ]}
      />
    </>
  );
}
