'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { get, send } from '@/lib/api/client';
import type { BulkUpload, Merchant, NotificationPreferences } from '@/lib/api/types';
import { attempt, checked, optional, text, type FormState } from '@/lib/form';
import { parsePoint } from '@/lib/geo';
import { parseMoney } from '@/lib/money';
import { NOTICES } from './notices';

export async function markNotificationsRead() {
  await send('POST', '/v2/notifications/read', {});
  revalidatePath('/m', 'layout');
}

export async function saveBusiness(_: FormState, form: FormData): Promise<FormState> {
  const low = parseMoney(text(form, 'low_balance') || '0');
  if (low === null) return { errors: { low_balance: 'Enter an amount' } };
  return attempt(async () => {
    const merchant = await get<Merchant>('/v2/merchant');
    await send('PATCH', '/v2/merchant', {
      name: text(form, 'name'),
      contact_email: text(form, 'contact_email'),
      contact_phone: text(form, 'contact_phone'),
      vat_number: optional(form, 'vat_number') ?? null,
      locale: text(form, 'locale'),
      settings: {
        auto_dispatch: checked(form, 'auto_dispatch'),
        sms_recipient: checked(form, 'sms_recipient'),
        return_policy: text(form, 'return_policy'),
        default_package_size: text(form, 'default_package_size'),
        low_balance_minor: low,
        payout_schedule: merchant.settings.payout_schedule ?? 'daily',
      },
    });
    revalidatePath('/m', 'layout');
  });
}

export async function updatePayoutSchedule(_: FormState, form: FormData): Promise<FormState> {
  const schedule = text(form, 'payout_schedule');
  if (schedule !== 'daily' && schedule !== 'weekly') {
    return { errors: { payout_schedule: 'Choose daily or weekly payouts' } };
  }
  return attempt(async () => {
    await send('PATCH', '/v2/merchant', { settings: { payout_schedule: schedule } });
    revalidatePath('/m/bank');
  });
}

export async function saveNotices(_: FormState, form: FormData): Promise<FormState> {
  const body = Object.fromEntries(
    NOTICES.filter(({ key }) => checked(form, key)).map(({ key }) => [key, true]),
  ) as NotificationPreferences;
  return attempt(async () => {
    await send('PUT', '/v2/merchant/notification-preferences', body);
    revalidatePath('/m/settings');
  });
}

export async function saveStore(id: string | null, _: FormState, form: FormData) {
  const point = parsePoint(text(form, 'pin'));
  if (!point) return { errors: { pin: 'Paste it like this: 6.5095, 3.3711' } };
  return attempt(async () => {
    await send(id ? 'PATCH' : 'POST', id ? `/v2/stores/${id}` : '/v2/stores', {
      name: text(form, 'name'),
      address: text(form, 'address'),
      ...point,
      contact_name: text(form, 'contact_name'),
      contact_phone: text(form, 'contact_phone'),
      opens_at: text(form, 'opens_at'),
      closes_at: text(form, 'closes_at'),
      ...(checked(form, 'is_default') ? { is_default: true } : {}),
    });
    revalidatePath('/m/stores');
  });
}

export async function closeStore(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/stores/${id}`);
    revalidatePath('/m/stores');
  });
}

export async function invite(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', '/v2/merchant/invites', {
      email: text(form, 'email'),
      role: text(form, 'role'),
    });
    revalidatePath('/m/team');
  });
}

export async function withdrawInvite(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/merchant/invites/${id}`);
    revalidatePath('/m/team');
  });
}

export async function changeRole(id: string, _: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('PATCH', `/v2/merchant/members/${id}`, { role: text(form, 'role') });
    revalidatePath('/m/team');
  });
}

export async function removeMember(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('DELETE', `/v2/merchant/members/${id}`);
    revalidatePath('/m/team');
  });
}

export async function changeCustomer(id: string, _: FormState, form: FormData) {
  return attempt(async () => {
    await send('PATCH', `/v2/customers/${id}`, {
      name: text(form, 'name'),
      email: optional(form, 'email') ?? null,
    });
    revalidatePath(`/m/customers/${id}`);
  });
}

export async function blockCustomer(id: string, blocked: boolean): Promise<FormState> {
  return attempt(async () => {
    await send('PATCH', `/v2/customers/${id}`, { blocked });
    revalidatePath(`/m/customers/${id}`);
  });
}

export async function uploadList(_: FormState, form: FormData): Promise<FormState> {
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { errors: { file: 'Choose a file' } };
  return attempt(async () => {
    const upload = await send<BulkUpload>('POST', '/v2/bulk-uploads', {
      filename: file.name,
      content: await file.text(),
      store_id: optional(form, 'store_id'),
    });
    redirect(`/m/bulk/${upload.id}`);
  });
}

export async function confirmUpload(id: string): Promise<FormState> {
  return attempt(async () => {
    await send('POST', `/v2/bulk-uploads/${id}/confirm`);
    revalidatePath(`/m/bulk/${id}`);
  });
}

export async function orderExport(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', '/v2/exports', {
      kind: text(form, 'kind'),
      from: text(form, 'from'),
      to: text(form, 'to'),
      city: optional(form, 'city'),
    });
    revalidatePath('/', 'layout');
  });
}
