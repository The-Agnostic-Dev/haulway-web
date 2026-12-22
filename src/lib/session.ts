import 'server-only';
import { cookies } from 'next/headers';
import { env } from './env';

const TOKEN = 'hw_session';
const MERCHANT = 'hw_merchant';

const options = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.cookieSecure,
  path: '/',
});

export async function readSession() {
  const jar = await cookies();
  return { token: jar.get(TOKEN)?.value, merchantId: jar.get(MERCHANT)?.value };
}

export async function startSession(token: string, expiresAt: string) {
  const jar = await cookies();
  jar.set(TOKEN, token, { ...options(), expires: new Date(expiresAt) });
  jar.delete(MERCHANT);
}

export async function chooseMerchant(merchantId: string) {
  (await cookies()).set(MERCHANT, merchantId, options());
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(TOKEN);
  jar.delete(MERCHANT);
}
