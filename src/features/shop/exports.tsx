import { ActionForm, Field, SelectField, Submit } from '@/components/form';
import { Refresher } from '@/components/refresher';
import { DataTable } from '@/components/table';
import { Card, StatusBadge } from '@/components/ui';
import type { City, ExportFile } from '@/lib/api/types';
import { CITIES, CITY_NAME, addDays, dayAndTime, localDay, plainDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { orderExport } from './actions';

export interface Report {
  name: string;
  title: string;
}

/** Shops and staff see the same page. Staff also choose a city. */
export function Exports(props: {
  reports: Report[];
  files: ExportFile[];
  zone: string;
  city?: City;
}) {
  const today = localDay(new Date(), props.zone);
  const busy = props.files.some((f) => f.status === 'queued' || f.status === 'running');
  return (
    <div className="stack">
      {busy && <Refresher seconds={5} />}
      <Card title="Make a file">
        <ActionForm action={orderExport} done="We are making your file. It shows up below.">
          <div className="pair">
            <SelectField
              name="kind"
              label="Report"
              options={props.reports.map((r) => ({ value: r.name, text: r.title }))}
            />
            {props.city && (
              <SelectField
                name="city"
                label="City"
                options={CITIES.map((c) => ({ value: c, text: CITY_NAME[c] }))}
                select={{ defaultValue: props.city }}
              />
            )}
          </div>
          <div className="pair">
            <Field
              name="from"
              label="From"
              input={{
                type: 'date',
                required: true,
                defaultValue: addDays(today, -30),
                max: today,
              }}
            />
            <Field
              name="to"
              label="To"
              input={{ type: 'date', required: true, defaultValue: today, max: today }}
            />
          </div>
          <Submit>Make the file</Submit>
        </ActionForm>
      </Card>
      <DataTable
        rows={props.files}
        rowKey={(f) => f.id}
        empty="No files yet."
        columns={[
          { head: 'Report', cell: (f) => words(f.kind) },
          { head: 'Period', cell: (f) => `${plainDay(f.from)} to ${plainDay(f.to)}` },
          { head: 'Asked for', cell: (f) => dayAndTime(f.created_at, props.zone) },
          { head: 'Status', cell: (f) => <StatusBadge status={f.status} /> },
          { head: 'Rows', num: true, cell: (f) => f.row_count ?? '' },
          {
            head: 'File',
            cell: (f) =>
              f.status === 'ready' && <a href={`/files/exports/${f.id}/download`}>Download</a>,
          },
        ]}
      />
    </div>
  );
}
