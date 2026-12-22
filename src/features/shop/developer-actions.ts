'use server';

import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import { attempt, text, type FormState } from '@/lib/form';

const chosen = (form: FormData, name: string) =>
  form.getAll(name).filter((v): v is string => typeof v === 'string');

export async function createKey(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const key = await send<{ secret: string }>('POST', '/v2/api-keys', {
      label: text(form, 'label'),
      scopes: chosen(form, 'scopes'),
    });
    revalidatePath('/m/developers');
    return { ok: true, secret: key.secret };
  });
}

export async function revokeKey(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/api-keys/${id}`);
    revalidatePath('/m/developers');
  });
}

export async function createEndpoint(_: FormState, form: FormData): Promise<FormState> {
  const events = chosen(form, 'events');
  return attempt(async () => {
    const endpoint = await send<{ secret: string }>('POST', '/v2/webhooks', {
      url: text(form, 'url'),
      events: events.length ? events : ['*'],
    });
    revalidatePath('/m/developers');
    return { ok: true, secret: endpoint.secret };
  });
}

export async function switchEndpoint(id: string, active: boolean): Promise<FormState> {
  return attempt(async () => {
    await send('PATCH', `/v2/webhooks/${id}`, { is_active: active });
    revalidatePath('/m/developers', 'layout');
  });
}

export async function removeEndpoint(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/webhooks/${id}`);
    revalidatePath('/m/developers');
  });
}

export async function redeliver(id: string, deliveryId: string): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/webhooks/${id}/deliveries/${deliveryId}/redeliver`);
    revalidatePath(`/m/developers/${id}`);
  });
}
