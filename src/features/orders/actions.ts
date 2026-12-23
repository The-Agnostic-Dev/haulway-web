'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { get, send } from '@/lib/api/client';
import type { City, OrderDetail, Quote, Slot } from '@/lib/api/types';
import { attempt, optional, text, type FormState } from '@/lib/form';
import type { Point } from '@/lib/geo';
import { offeredSlot, orderBody, quoteBody, type Draft } from './booking';

export type QuoteAnswer = FormState & { quote?: Quote };

export async function getQuote(draft: Draft, point: Point): Promise<QuoteAnswer> {
  let quote: Quote | undefined;
  const state = await attempt(async () => {
    quote = await send<Quote>('POST', '/v2/quotes', quoteBody(draft, point));
  });
  return { ...state, quote };
}

/** `key` is made once per form, so pressing the button twice books once. */
export async function bookOrder(
  draft: Draft,
  point: Point,
  quoteId: string,
  key: string,
): Promise<FormState> {
  return attempt(async () => {
    const order = await send<OrderDetail & { checkout_url: string | null }>(
      'POST',
      '/v2/orders',
      orderBody(draft, point, quoteId),
      { idempotencyKey: key },
    );
    revalidatePath('/m', 'layout');
    if (order.checkout_url) redirect(order.checkout_url);
    redirect(`/m/orders/${order.id}?booked=1`);
  });
}

export async function cancelOrder(id: string, _: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/orders/${id}/cancel`, { reason: text(form, 'reason') });
    revalidatePath('/', 'layout');
  });
}

export async function requestRider(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/orders/${id}/request-rider`);
    revalidatePath('/', 'layout');
  });
}

export async function changeOrder(
  id: string,
  city: City,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  return attempt(async () => {
    if (form.has('scheduled_for')) {
      const scheduled_for = optional(form, 'scheduled_for');
      if (!scheduled_for) return { message: 'Choose a pickup time.' };
      const slots = await get<Slot[]>('/v2/slots', { city });
      if (!offeredSlot(slots, scheduled_for)) {
        return { message: 'That pickup time is no longer free. Choose another one.' };
      }
      await send('PATCH', `/v2/orders/${id}`, { scheduled_for });
    } else {
      await send('PATCH', `/v2/orders/${id}`, {
        recipient_name: text(form, 'recipient_name'),
        recipient_phone: text(form, 'recipient_phone'),
        dropoff_note: optional(form, 'dropoff_note') ?? null,
        package_note: optional(form, 'package_note') ?? null,
        merchant_reference: optional(form, 'merchant_reference') ?? null,
      });
    }
    revalidatePath(`/m/orders/${id}`);
  });
}
