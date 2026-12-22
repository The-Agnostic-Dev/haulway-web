'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { get, send } from '@/lib/api/client';
import type { OrderRow, Ticket } from '@/lib/api/types';
import { attempt, checked, optional, text, type FormState } from '@/lib/form';
import { parseMoney } from '@/lib/money';

/** People type the code of a delivery, the API wants its id. */
async function orderIdOf(code: string | undefined): Promise<string | null> {
  if (!code) return null;
  const found = await get<OrderRow[]>('/v2/orders', { q: code, limit: 1 });
  return found[0]?.id ?? null;
}

export async function openTicket(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const code = optional(form, 'order_code');
    const orderId = await orderIdOf(code);
    if (code && !orderId) return { errors: { order_code: 'We cannot find this delivery' } };
    const ticket = await send<Ticket>('POST', '/v2/support/tickets', {
      category: text(form, 'category'),
      subject: text(form, 'subject'),
      body: text(form, 'body'),
      order_id: orderId,
    });
    redirect(`/m/support/${ticket.id}`);
  });
}

export async function reply(id: string, _: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/support/tickets/${id}/messages`, {
      body: text(form, 'body'),
      internal: checked(form, 'internal'),
    });
    revalidatePath('/', 'layout');
  });
}

export async function changeTicket(id: string, _: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('PATCH', `/v2/support/tickets/${id}`, {
      status: text(form, 'status'),
      priority: text(form, 'priority'),
      category: text(form, 'category'),
      assignee_id: optional(form, 'assignee_id') ?? null,
    });
    revalidatePath('/support', 'layout');
  });
}

export async function takeTicket(id: string, userId: string): Promise<FormState> {
  return attempt(async () => {
    await send('PATCH', `/v2/support/tickets/${id}`, { assignee_id: userId });
    revalidatePath('/support', 'layout');
  });
}

export async function decideClaim(
  id: string,
  approve: boolean,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const amount = approve ? parseMoney(text(form, 'amount')) : undefined;
  if (amount === null) return { errors: { amount_minor: 'Enter an amount' } };
  return attempt(async () => {
    await send('POST', `/v2/ops/claims/${id}/decide`, {
      approve,
      amount_minor: amount,
      note: optional(form, 'note') ?? null,
    });
    revalidatePath('/support/claims');
  });
}

export async function askRefund(orderId: string, _: FormState, form: FormData): Promise<FormState> {
  const amount = parseMoney(text(form, 'amount'));
  if (!amount) return { errors: { amount_minor: 'Enter an amount' } };
  return attempt(async () => {
    await send('POST', '/v2/ops/refunds', {
      order_id: orderId,
      amount_minor: amount,
      destination: text(form, 'destination'),
      reason: text(form, 'reason'),
    });
    revalidatePath('/', 'layout');
  });
}

export async function decideRefund(id: string, answer: 'approve' | 'reject'): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/ops/refunds/${id}/${answer}`);
    revalidatePath('/support/refunds');
  });
}
