import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Check, Field } from '@/components/form';
import { Pager } from '@/components/pager';
import { FilterForm } from '@/components/filter-form';
import { DataTable } from '@/components/table';
import { Badge, PageHead, StatusBadge } from '@/components/ui';
import { resolveIncident } from '@/features/ops/actions';
import { CityTabs } from '@/features/ops/city-tabs';
import { IncidentForm } from '@/features/ops/incident-form';
import { api } from '@/lib/api/client';
import type { Incident } from '@/lib/api/ops-types';
import type { City, Page } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, asCity, dayAndTime } from '@/lib/dates';
import { words, type Tone } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Incidents' };

const SEVERITY: Record<Incident['severity'], Tone> = {
  low: 'neutral',
  medium: 'warn',
  high: 'bad',
};

export default async function IncidentsPage(props: PageProps<'/ops/incidents'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const city = params.city as City | undefined;
  const incidents = await api<Page<Incident>>('/v2/ops/incidents', {
    query: { city, status: params.status, rider_id: params.rider, cursor: params.cursor },
  });
  return (
    <>
      <PageHead title="Incidents">
        {hasRole(user, 'ops', 'support') && <IncidentForm city={asCity(city)} />}
      </PageHead>
      <CityTabs all path="/ops/incidents" params={params} city={city} />
      <FilterForm
        params={params}
        keep={['city', 'rider']}
        filters={[
          {
            name: 'status',
            label: 'Status',
            options: [
              { value: 'open', text: 'Open' },
              { value: 'resolved', text: 'Resolved' },
            ],
          },
        ]}
      />
      <DataTable
        rows={incidents.data}
        rowKey={(i) => i.id}
        empty="No incidents."
        columns={[
          { head: 'When', cell: (i) => dayAndTime(i.created_at, TIMEZONE[i.city]) },
          {
            head: 'What',
            cell: (i) => (
              <>
                <span className="row">
                  {words(i.kind)}
                  <Badge tone={SEVERITY[i.severity]}>{words(i.severity)}</Badge>
                </span>
                <div className="small">{i.description}</div>
              </>
            ),
          },
          {
            head: 'Rider',
            cell: (i) =>
              i.rider_id && <Link href={`/ops/riders/${i.rider_id}`}>{i.rider_name}</Link>,
          },
          {
            head: 'Delivery',
            cell: (i) => i.order_id && <Link href={`/ops/orders/${i.order_id}`}>{i.code}</Link>,
          },
          { head: 'Status', cell: (i) => <StatusBadge status={i.status} /> },
          {
            head: '',
            cell: (i) =>
              i.status === 'open' &&
              hasRole(user, 'ops') && (
                <DialogForm
                  quiet
                  small
                  open="Resolve"
                  title="Resolve this incident"
                  submit="Resolve"
                  action={resolveIncident.bind(null, i.id)}
                >
                  {i.rider_id && (
                    <Check
                      name="strike"
                      label="Give the rider a strike. Too many strikes suspend them."
                    />
                  )}
                  <Field name="reason" label="What did you do? (optional)" />
                </DialogForm>
              ),
          },
        ]}
      />
      <Pager path="/ops/incidents" params={params} next={incidents.page.next_cursor} />
    </>
  );
}
