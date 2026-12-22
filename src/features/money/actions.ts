'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { send } from '@/lib/api/client';
import type { BankAccount, Payment } from '@/lib/api/types';
import { attempt, text, type FormState } from '@/lib/form';
import { parseMoney } from '@/lib/money';

const BAD_AMOUNT = 'Enter an amount, such as 1500 or 1,500.50';

export async function topUp(_: FormState, form: FormData): Promise<FormState> {
  const amount = parseMoney(text(form, 'amount'));
  if (!amount) return { errors: { amount_minor: BAD_AMOUNT } };
  return attempt(async () => {
    const payment = await send<Payment>('POST', '/v2/payments/top-up', { amount_minor: amount });
    if (payment.checkout_url) redirect(payment.checkout_url);
  });
}

export async function openClaim(id: string, _: FormState, form: FormData): Promise<FormState> {
  const amount = parseMoney(text(form, 'amount'));
  if (!amount) return { errors: { claimed_minor: BAD_AMOUNT } };
  return attempt(async () => {
    await send('POST', '/v2/claims', {
      order_id: id,
      kind: text(form, 'kind'),
      description: text(form, 'description'),
      claimed_minor: amount,
    });
    redirect('/m/claims?sent=1');
  });
}

export async function addBankAccount(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send<BankAccount>('POST', '/v2/bank-accounts', {
      bank_code: text(form, 'bank_code'),
      account_number: text(form, 'account_number').replace(/\s/g, ''),
      account_name: text(form, 'account_name'),
    });
    revalidatePath('/m/bank');
  });
}

export async function makePrimary(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/bank-accounts/${id}/primary`);
    revalidatePath('/m/bank');
  });
}

export async function removeBankAccount(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/bank-accounts/${id}`);
    revalidatePath('/m/bank');
  });
}
