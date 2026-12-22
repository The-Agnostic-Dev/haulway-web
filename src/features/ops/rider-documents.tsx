import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { StatusBadge } from '@/components/ui';
import type { RiderDocument } from '@/lib/api/ops-types';
import { localDay, plainDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { approveDocument, rejectDocument } from './actions';

export function RiderDocuments(props: { documents: RiderDocument[]; canReview: boolean }) {
  const today = localDay(new Date(), 'UTC');
  return (
    <DataTable
      caption="Documents"
      rows={props.documents}
      rowKey={(d) => d.id}
      empty="Nothing uploaded yet."
      columns={[
        { head: 'Document', cell: (d) => words(d.kind) },
        {
          head: 'Status',
          cell: (d) => (
            <>
              <StatusBadge status={d.status} />
              {d.note && <div className="small">{d.note}</div>}
            </>
          ),
        },
        {
          head: 'Good until',
          cell: (d) =>
            d.expires_on && (
              <span className={d.expires_on < today ? 'error' : undefined}>
                {plainDay(d.expires_on)}
              </span>
            ),
        },
        {
          head: '',
          cell: (d) =>
            props.canReview &&
            d.status === 'submitted' && (
              <span className="row">
                <ActionButton action={approveDocument.bind(null, d.id)}>Approve</ActionButton>
                <DialogForm
                  small
                  quiet
                  open="Reject"
                  title={`Reject: ${words(d.kind)}`}
                  submit="Reject"
                  action={rejectDocument.bind(null, d.id)}
                >
                  <Field
                    name="note"
                    label="What should the rider do?"
                    input={{ required: true, minLength: 3 }}
                  />
                </DialogForm>
              </span>
            ),
        },
      ]}
    />
  );
}
