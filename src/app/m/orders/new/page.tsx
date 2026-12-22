import { PageHead } from '@/components/ui';
import { BookingForm } from '@/features/orders/booking-form';
import { get } from '@/lib/api/client';
import type { CustomerDetail, Merchant, OrderDetail, Slot, Store, Wallet, Zone } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { centre } from '@/lib/geo';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Book a delivery' };

export default async function NewOrderPage(props: PageProps<'/m/orders/new'>) {
  const [{ shop }, params] = await Promise.all([requireMerchant(), readParams(props.searchParams)]);
  const [stores, zones, slots, wallet, merchant, flags, customer, fromOrder] = await Promise.all([
    get<Store[]>('/v2/stores'),
    get<Zone[]>('/v2/zones'),
    get<Slot[]>('/v2/slots', { city: shop.city }),
    get<Wallet>('/v2/wallet'),
    get<Merchant>('/v2/merchant'),
    get<Record<string, boolean>>('/v2/flags'),
    params.customer ? get<CustomerDetail>(`/v2/customers/${params.customer}`) : undefined,
    params.from ? get<OrderDetail>(`/v2/orders/${params.from}`) : undefined,
  ]);
  const areas = zones
    .filter((z) => z.city === shop.city && z.is_active)
    .map((z) => ({ id: z.id, name: z.name, point: centre(z.polygon), polygon: z.polygon }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHead
        title="Book a delivery"
        note={fromOrder ? `Again from ${fromOrder.code}` : undefined}
      />
      <BookingForm
        stores={stores}
        areas={areas}
        slots={flags.schedule_slots ? slots : []}
        wallet={wallet}
        customer={customer}
        from={fromOrder}
        payment={{
          invoice: merchant.billing_mode === 'invoice',
          card: Boolean(flags.card_checkout),
        }}
        packageSize={merchant.settings.default_package_size}
        city={shop.city}
      />
    </>
  );
}
