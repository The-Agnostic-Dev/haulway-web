import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { redeliver } from '@/features/shop/developer-actions';
import { get } from '@/lib/api/client';
import type { WebhookDelivery } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';

export const metadata = { title: 'Webhook' };

export default async function WebhookPage(props: PageProps<'/m/developers/[id]'>) {
  const [{ id }, { shop }] = await Promise.all([props.params, requireMerchant()]);
  const deliveries = await get<WebhookDelivery[]>(`/v2/webhooks/${id}/deliveries`);
  const zone = TIMEZONE[shop.city];
  return (
    <>
      <PageHead title="Webhook calls" note={<Link href="/m/developers">Back to developers</Link>} />
      <DataTable
        rows={deliveries}
        rowKey={(d) => d.id}
        empty="We have not called this address yet."
        columns={[
          { head: 'When', cell: (d) => dayAndTime(d.created_at, zone) },
          {
            head: 'Event',
            cell: (d) => (
              <details>
                <summary>
                  <code>{d.event_type}</code>
                </summary>
                <pre className="small">{JSON.stringify(d.payload, null, 2)}</pre>
                {d.response_body && <pre className="small">{d.response_body}</pre>}
              </details>
            ),
          },
          { head: 'Status', cell: (d) => <StatusBadge status={d.status} /> },
          { head: 'Tries', num: true, cell: (d) => d.attempts },
          { head: 'Your answer', num: true, cell: (d) => d.response_code ?? '' },
          {
            head: '',
            cell: (d) => (
              <ActionButton quiet action={redeliver.bind(null, id, d.id)}>
                Send again
              </ActionButton>
            ),
          },
        ]}
      />
    </>
  );
}
