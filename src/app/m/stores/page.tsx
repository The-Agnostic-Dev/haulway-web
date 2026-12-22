import { ActionButton } from '@/components/action-button';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { closeStore } from '@/features/shop/actions';
import { StoreForm } from '@/features/shop/store-form';
import { get } from '@/lib/api/client';
import type { Store } from '@/lib/api/types';
import { atLeast, requireMerchant } from '@/lib/auth';

export const metadata = { title: 'Stores' };

export default async function StoresPage() {
  const { shop } = await requireMerchant();
  const stores = await get<Store[]>('/v2/stores');
  const canChange = atLeast(shop.role, 'manager');
  return (
    <>
      <PageHead title="Stores" note="Where riders pick up your parcels.">
        {canChange && <StoreForm />}
      </PageHead>
      <DataTable
        rows={stores}
        rowKey={(s) => s.id}
        empty="Add your first store to start booking."
        columns={[
          {
            head: 'Store',
            cell: (s) => (
              <>
                <span className="row">
                  <strong>{s.name}</strong>
                  {s.is_default && <Badge>Usual</Badge>}
                  <Badge tone={s.is_open ? 'good' : 'neutral'}>
                    {s.is_open ? 'Open' : 'Closed'}
                  </Badge>
                </span>
                <div className="muted small">{s.address}</div>
              </>
            ),
          },
          { head: 'Contact', cell: (s) => `${s.contact_name}, ${s.contact_phone}` },
          { head: 'Hours', cell: (s) => `${s.opens_at} to ${s.closes_at}` },
          {
            head: '',
            cell: (s) =>
              canChange && (
                <span className="row">
                  <StoreForm store={s} />
                  {!s.is_default && (
                    <ActionButton quiet action={closeStore.bind(null, s.id)}>
                      Remove
                    </ActionButton>
                  )}
                </span>
              ),
          },
        ]}
      />
    </>
  );
}
