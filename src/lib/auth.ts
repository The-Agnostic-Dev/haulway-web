import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { get } from './api/client';
import type { Me, Membership, MerchantRole, StaffRole } from './api/types';

/** Once per request, however many components ask. */
export const currentUser = cache(() => get<Me>('/v2/me'));

export function homeFor(user: Pick<Me, 'kind' | 'role'>): string {
  if (user.kind === 'staff') return user.role === 'support' ? '/support' : '/ops';
  if (user.kind === 'rider') return '/rider-app';
  return '/m';
}

export async function requireMerchant(): Promise<{ user: Me; shop: Membership }> {
  const user = await currentUser();
  if (user.kind !== 'merchant_user') redirect(homeFor(user));
  const shop = user.memberships.find((m) => m.id === user.merchant_id);
  if (!shop) redirect('/sign-in');
  return { user, shop };
}

export async function requireStaff(...roles: StaffRole[]): Promise<Me> {
  const user = await currentUser();
  if (user.kind !== 'staff') redirect(homeFor(user));
  if (roles.length && user.role !== 'admin' && !roles.includes(user.role as StaffRole)) {
    redirect(homeFor(user));
  }
  return user;
}

const RANK: Record<MerchantRole, number> = { staff: 0, manager: 1, owner: 2 };
export const atLeast = (role: MerchantRole | null, needed: MerchantRole) =>
  role !== null && RANK[role] >= RANK[needed];

export const hasRole = (user: Me, ...roles: StaffRole[]) =>
  user.role === 'admin' || roles.includes(user.role as StaffRole);
