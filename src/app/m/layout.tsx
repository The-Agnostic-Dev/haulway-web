import type { ReactNode } from 'react';
import { Shell } from '@/components/shell';
import { Notice } from '@/components/ui';
import { NotificationBell } from '@/features/shop/notification-bell';
import { ShopSwitch } from '@/features/shop/shop-switch';
import { get } from '@/lib/api/client';
import type { AppNotification, Merchant } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { shopNav } from '@/lib/nav';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const { user, shop } = await requireMerchant();
  const [merchant, inbox] = await Promise.all([
    get<Merchant>('/v2/merchant'),
    get<{ unread: number; items: AppNotification[] }>('/v2/notifications'),
  ]);
  return (
    <Shell
      user={user}
      root="/m"
      groups={shopNav(shop.role, merchant.billing_mode)}
      top={
        <>
          <ShopSwitch shops={user.memberships} current={shop.id} />
          <NotificationBell unread={inbox.unread} items={inbox.items.slice(0, 15)} />
        </>
      }
    >
      {merchant.status === 'pending' && (
        <p>
          <Notice tone="warn">
            We are checking your account. You can set everything up now and book when we are done.
          </Notice>
        </p>
      )}
      {merchant.status === 'suspended' && (
        <p>
          <Notice tone="bad">Your account is suspended. Write to support to sort it out.</Notice>
        </p>
      )}
      {children}
    </Shell>
  );
}
