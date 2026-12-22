import Link from 'next/link';
import { ActionButton } from '@/components/action-button';
import { Refresher } from '@/components/refresher';
import { DataTable } from '@/components/table';
import { Notice, PageHead, StatusBadge } from '@/components/ui';
import { confirmUpload } from '@/features/shop/actions';
import { get } from '@/lib/api/client';
import type { BulkUploadDetail } from '@/lib/api/types';

export const metadata = { title: 'List' };

export default async function BulkDetailPage(props: PageProps<'/m/bulk/[id]'>) {
  const { id } = await props.params;
  const upload = await get<BulkUploadDetail>(`/v2/bulk-uploads/${id}`);
  const wrong = upload.total_rows - upload.valid_rows;
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {upload.filename} <StatusBadge status={upload.status} />
          </span>
        }
      >
        {upload.status === 'ready' && upload.valid_rows > 0 && (
          <ActionButton action={confirmUpload.bind(null, id)}>
            Book {upload.valid_rows} deliveries
          </ActionButton>
        )}
      </PageHead>
      {['validating', 'processing'].includes(upload.status) && <Refresher seconds={3} />}
      {upload.status === 'ready' && wrong > 0 && (
        <p>
          <Notice tone="warn">
            {wrong} of {upload.total_rows} rows have a mistake and will be left out. Change them in
            your file and upload it again to book them too.
          </Notice>
        </p>
      )}
      {upload.status === 'done' && (
        <p>
          <Notice tone="good">{upload.created_orders} deliveries were booked.</Notice>
        </p>
      )}
      <DataTable
        rows={upload.rows}
        rowKey={(r) => r.row}
        empty="No rows."
        columns={[
          { head: 'Row', num: true, cell: (r) => r.row },
          { head: 'Name', cell: (r) => r.recipient_name },
          { head: 'Address', cell: (r) => r.address },
          {
            head: 'Result',
            cell: (r) => {
              if (r.order) return <Link href={`/m/orders/${r.order.id}`}>{r.order.code}</Link>;
              return r.errors.length ? (
                <span className="error">{r.errors.join('. ')}</span>
              ) : (
                'Good'
              );
            },
          },
        ]}
      />
    </>
  );
}
