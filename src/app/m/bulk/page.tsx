import Link from 'next/link';
import { ActionForm, Field, SelectField, Submit } from '@/components/form';
import { DataTable } from '@/components/table';
import { Card, PageHead, StatusBadge } from '@/components/ui';
import { uploadList } from '@/features/shop/actions';
import { get } from '@/lib/api/client';
import type { BulkUpload, Store } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE, dayAndTime } from '@/lib/dates';

export const metadata = { title: 'Upload a list' };

export default async function BulkPage() {
  const { shop } = await requireMerchant();
  const [uploads, stores] = await Promise.all([
    get<BulkUpload[]>('/v2/bulk-uploads'),
    get<Store[]>('/v2/stores'),
  ]);
  return (
    <>
      <PageHead title="Upload a list" note="Book many deliveries at once from a spreadsheet." />
      <Card
        title="New list"
        action={<a href="/files/bulk-uploads/template.csv">Download the example file</a>}
      >
        <ActionForm action={uploadList}>
          <Field
            name="file"
            errorName="content"
            label="CSV file"
            hint="One delivery per row, at most 500. We check every row before anything is booked."
            input={{ type: 'file', accept: '.csv,text/csv', required: true }}
          />
          <SelectField
            name="store_id"
            label="Pick up at"
            options={stores.map((s) => ({ value: s.id, text: s.name }))}
          />
          <Submit>Check the list</Submit>
        </ActionForm>
      </Card>
      <h2 style={{ margin: '24px 0 12px' }}>Earlier lists</h2>
      <DataTable
        rows={uploads}
        rowKey={(u) => u.id}
        empty="No lists yet."
        columns={[
          { head: 'File', cell: (u) => <Link href={`/m/bulk/${u.id}`}>{u.filename}</Link> },
          { head: 'Uploaded', cell: (u) => dayAndTime(u.created_at, TIMEZONE[shop.city]) },
          { head: 'Status', cell: (u) => <StatusBadge status={u.status} /> },
          { head: 'Rows', num: true, cell: (u) => u.total_rows },
          { head: 'Booked', num: true, cell: (u) => u.created_orders },
        ]}
      />
    </>
  );
}
