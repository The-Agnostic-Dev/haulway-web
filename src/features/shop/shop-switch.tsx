'use client';

import { switchShop } from '@/features/account/actions';
import type { Membership } from '@/lib/api/types';

export function ShopSwitch({ shops, current }: { shops: Membership[]; current: string }) {
  if (shops.length < 2) return <strong>{shops[0]?.name}</strong>;
  return (
    <form action={switchShop}>
      <select
        name="merchant_id"
        aria-label="Shop"
        defaultValue={current}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {shops.map((shop) => (
          <option key={shop.id} value={shop.id}>
            {shop.name}
          </option>
        ))}
      </select>
    </form>
  );
}
