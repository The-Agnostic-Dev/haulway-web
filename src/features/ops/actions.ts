'use server';

import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import { attempt, checked, optional, text, type FormState } from '@/lib/form';
import { parseMoney } from '@/lib/money';

/** Sends a change and shows the new state of every page in operations. */
async function change(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<FormState> {
  return attempt(async () => {
    await send(method, path, body);
    revalidatePath('/', 'layout');
  });
}

export async function assignRider(orderId: string, riderId: string) {
  return change('POST', `/v2/ops/orders/${orderId}/assign`, { rider_id: riderId });
}

export async function unassignRider(orderId: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/orders/${orderId}/unassign`, { reason: text(form, 'reason') });
}

export async function returnOrder(orderId: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/orders/${orderId}/return`, { reason: text(form, 'reason') });
}

export async function setMerchantStatus(
  id: string,
  status: 'active' | 'suspended',
  _: FormState,
  form: FormData,
) {
  return change('POST', `/v2/ops/merchants/${id}/status`, {
    status,
    reason: optional(form, 'reason'),
  });
}

export async function setBilling(id: string, _: FormState, form: FormData): Promise<FormState> {
  const limit = parseMoney(text(form, 'credit_limit') || '0');
  if (limit === null) return { errors: { credit_limit_minor: 'Enter an amount' } };
  return change('PUT', `/v2/ops/merchants/${id}/billing`, {
    billing_mode: text(form, 'billing_mode'),
    credit_limit_minor: limit,
  });
}

export async function adjustWallet(id: string, _: FormState, form: FormData): Promise<FormState> {
  const amount = parseMoney(text(form, 'amount'));
  if (!amount) return { errors: { amount_minor: 'Enter an amount' } };
  return change('POST', `/v2/ops/merchants/${id}/wallet/adjustments`, {
    amount_minor: text(form, 'direction') === 'take' ? -amount : amount,
    reason: text(form, 'reason'),
    reference: optional(form, 'reference'),
  });
}

export async function setRiderStatus(
  id: string,
  status: 'active' | 'suspended',
  _: FormState,
  form: FormData,
) {
  return change('POST', `/v2/ops/riders/${id}/status`, {
    status,
    reason: optional(form, 'reason'),
  });
}

export async function changeRider(id: string, _: FormState, form: FormData) {
  return change('PATCH', `/v2/ops/riders/${id}`, {
    vehicle_type: text(form, 'vehicle_type'),
    plate_number: optional(form, 'plate_number') ?? null,
    city: text(form, 'city'),
  });
}

export async function approveDocument(id: string) {
  return change('POST', `/v2/ops/documents/${id}/review`, { approve: true });
}

export async function rejectDocument(id: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/documents/${id}/review`, {
    approve: false,
    note: text(form, 'note'),
  });
}

export async function reportIncident(_: FormState, form: FormData) {
  return change('POST', '/v2/ops/incidents', {
    city: text(form, 'city'),
    rider_id: optional(form, 'rider_id') ?? null,
    order_id: optional(form, 'order_id') ?? null,
    kind: text(form, 'kind'),
    severity: text(form, 'severity'),
    description: text(form, 'description'),
  });
}

export async function resolveIncident(id: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/incidents/${id}/resolve`, {
    strike: checked(form, 'strike'),
    reason: optional(form, 'reason'),
  });
}

export async function receiveParcel(hubId: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/hubs/${hubId}/parcels`, {
    code: text(form, 'code'),
    shelf: optional(form, 'shelf') ?? null,
  });
}

export async function releaseParcel(id: string, _: FormState, form: FormData) {
  return change('POST', `/v2/ops/parcels/${id}/release`, {
    released_to: text(form, 'released_to'),
  });
}
