import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Field, TextArea } from '@/components/form';
import { FilterForm } from '@/components/filter-form';
import { Pager } from '@/components/pager';
import { DataTable } from '@/components/table';
import { PageHead, StatusBadge } from '@/components/ui';
import { decideClaim } from '@/features/support/actions';
import { api } from '@/lib/api/client';
import type { Claim, Page } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, fullDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money, toInput } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Claims' };

export default async function StaffClaimsPage(props: PageProps<'/support/claims'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const claims = await api<Page<Claim>>('/v2/claims', {
    query: { status: params.status, cursor: params.cursor },
  });
  const decides = hasRole(user, 'support', 'finance');
  return (
    <>
      <PageHead title="Claims" />
      <FilterForm
        params={params}
        filters={[
          {
            name: 'status',
            label: 'Status',
            options: ['submitted', 'paid', 'rejected'].map((s) => ({ value: s, text: words(s) })),
          },
        ]}
      />
      <DataTable
        rows={claims.data}
        rowKey={(c) => c.id}
        empty="No claims."
        columns={[
          {
            head: 'Delivery',
            cell: (c) => (
              <>
                <Link href={`/ops/orders/${c.order.id}`}>{c.order.code}</Link>
                <div className="muted small">{c.merchant.name}</div>
              </>
            ),
          },
          {
            head: 'What',
            cell: (c) => (
              <>
                {words(c.kind)}
                <div className="small">{c.description}</div>
              </>
            ),
          },
          { head: 'Sent', cell: (c) => fullDay(c.created_at, TIMEZONE.lagos) },
          { head: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
          {
            head: 'Value given',
            num: true,
            cell: (c) => money(c.declared_value_minor, c.currency),
          },
          { head: 'Asked', num: true, cell: (c) => money(c.claimed_minor, c.currency) },
          {
            head: '',
            cell: (c) => decides && c.status === 'submitted' && <Decide claim={c} />,
          },
        ]}
      />
      <Pager path="/support/claims" params={params} next={claims.page.next_cursor} />
    </>
  );
}

function Decide({ claim }: { claim: Claim }) {
  return (
    <span className="row">
      <DialogForm
        small
        open="Pay"
        title={`Pay claim ${claim.order.code}`}
        submit="Pay into the wallet"
        action={decideClaim.bind(null, claim.id, true)}
      >
        <Field
          name="amount"
          errorName="amount_minor"
          label={`Amount in ${claim.currency}`}
          input={{
            inputMode: 'decimal',
            required: true,
            defaultValue: toInput(claim.claimed_minor),
          }}
        />
        <TextArea name="note" label="Note for the shop (optional)" />
      </DialogForm>
      <DialogForm
        small
        quiet
        open="Reject"
        title={`Reject claim ${claim.order.code}`}
        submit="Reject"
        action={decideClaim.bind(null, claim.id, false)}
      >
        <TextArea name="note" label="Tell the shop why" textarea={{ required: true }} />
      </DialogForm>
    </span>
  );
}
