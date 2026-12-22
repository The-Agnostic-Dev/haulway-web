'use server';

import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import { attempt, optional, text, type FormState } from '@/lib/form';
import { parseMoney } from '@/lib/money';

const BAD_AMOUNT = 'Enter an amount';

export async function handInCash(
  riderId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const ids = form.getAll('collection_ids');
  if (ids.length === 0) return { message: 'Choose the deliveries this cash is for.' };
  const received = parseMoney(text(form, 'received'));
  if (received === null) return { errors: { received_minor: BAD_AMOUNT } };
  return attempt(async () => {
    await send('POST', `/v2/ops/riders/${riderId}/remittances`, {
      collection_ids: ids,
      received_minor: received,
      method: text(form, 'method'),
      note: optional(form, 'note') ?? null,
    });
    revalidatePath('/ops/cash', 'layout');
  });
}

export async function changePayout(
  id: string,
  what: 'hold' | 'release' | 'retry',
  _: FormState,
  form: FormData,
): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/ops/payouts/${id}/${what}`, { reason: optional(form, 'reason') });
    revalidatePath('/ops/payouts', 'layout');
  });
}

export async function recordInvoicePayment(
  id: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const amount = parseMoney(text(form, 'amount'));
  if (!amount) return { errors: { amount_minor: BAD_AMOUNT } };
  return attempt(async () => {
    await send('POST', `/v2/ops/invoices/${id}/payments`, {
      amount_minor: amount,
      reference: text(form, 'reference'),
    });
    revalidatePath('/ops/invoices', 'layout');
  });
}

export async function verifyAccount(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/ops/bank-accounts/${id}/verify`);
    revalidatePath('/ops/bank-accounts');
  });
}
