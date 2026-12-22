'use server';

import { redirect } from 'next/navigation';
import { homeFor } from '@/lib/auth';
import { send } from '@/lib/api/client';
import { attempt, optional, text, type FormState } from '@/lib/form';
import { chooseMerchant, endSession, startSession } from '@/lib/session';
import { safeNext } from '@/lib/url';
import type { Me } from '@/lib/api/types';

interface SignedIn {
  token: string;
  expires_at: string;
  user: Pick<Me, 'role'>;
}

const kindOf = (role: Me['role']): Me['kind'] =>
  role === 'merchant' ? 'merchant_user' : role === 'rider' ? 'rider' : 'staff';

const anonymous = { anonymous: true } as const;

async function enter(answer: SignedIn, next?: string): Promise<never> {
  await startSession(answer.token, answer.expires_at);
  const { role } = answer.user;
  redirect(safeNext(next, homeFor({ role, kind: kindOf(role) })));
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const body = { email: text(form, 'email'), password: String(form.get('password') ?? '') };
    const answer = await send<SignedIn>('POST', '/v2/auth/sign-in', body, anonymous);
    await enter(answer, optional(form, 'next'));
  });
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const answer = await send<SignedIn>(
      'POST',
      '/v2/auth/sign-up',
      {
        full_name: text(form, 'full_name'),
        business_name: text(form, 'business_name'),
        email: text(form, 'email'),
        phone: text(form, 'phone'),
        password: String(form.get('password') ?? ''),
        city: text(form, 'city'),
        referral_code: optional(form, 'referral_code'),
      },
      anonymous,
    );
    await enter(answer);
  });
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', '/v2/auth/forgot-password', { email: text(form, 'email') }, anonymous);
  });
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const body = { token: text(form, 'token'), password: String(form.get('password') ?? '') };
    await send('POST', '/v2/auth/reset-password', body, anonymous);
    redirect('/sign-in?reset=1');
  });
}

export async function acceptInvite(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    const body = {
      token: text(form, 'token'),
      full_name: optional(form, 'full_name'),
      password: String(form.get('password') ?? '') || undefined,
    };
    await enter(await send<SignedIn>('POST', '/v2/auth/accept-invite', body, anonymous));
  });
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send('POST', '/v2/auth/change-password', {
      current_password: String(form.get('current_password') ?? ''),
      password: String(form.get('password') ?? ''),
    });
  });
}

export async function switchShop(form: FormData) {
  await chooseMerchant(text(form, 'merchant_id'));
  redirect('/m');
}

export async function signOut() {
  // The cookie goes in any case, also when the API cannot be reached.
  await send('POST', '/v2/auth/sign-out').catch(() => undefined);
  await endSession();
  redirect('/sign-in');
}
