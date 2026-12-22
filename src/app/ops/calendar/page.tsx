import { ActionButton } from '@/components/action-button';
import { DialogForm } from '@/components/confirm-button';
import { Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { PageHead } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { WEEKDAYS } from '@/features/ops/rules';
import { addHoliday, removeHoliday, setWindow } from '@/features/ops/setup-actions';
import { get } from '@/lib/api/client';
import type { Holiday, ServiceWindow } from '@/lib/api/ops-types';
import type { City } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { TIMEZONE, asCity, localDay, plainShortDay } from '@/lib/dates';
import { SERVICE } from '@/lib/labels';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Opening hours' };

const short = (time: string) => time.slice(0, 5);

export default async function CalendarPage(props: PageProps<'/ops/calendar'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const city = asCity(params.city);
  const year = Number(params.year) || Number(localDay(new Date(), TIMEZONE[city]).slice(0, 4));
  const [windows, holidays] = await Promise.all([
    get<ServiceWindow[]>('/v2/ops/service-windows', { city }),
    get<Holiday[]>('/v2/ops/holidays', { city, year }),
  ]);
  const canChange = hasRole(user, 'ops');
  return (
    <>
      <PageHead title="Opening hours" />
      <CityTabs path="/ops/calendar" params={params} city={city} />
      <DataTable
        rows={windows}
        rowKey={(w) => `${w.service}-${w.weekday}`}
        empty="No hours yet."
        columns={[
          { head: 'Service', cell: (w) => SERVICE[w.service] },
          { head: 'Day', cell: (w) => WEEKDAYS[w.weekday] },
          { head: 'Open', cell: (w) => `${short(w.opens_at)} to ${short(w.closes_at)}` },
          { head: 'Book before', cell: (w) => w.cutoff_at && short(w.cutoff_at) },
          { head: 'At most', num: true, cell: (w) => w.capacity ?? 'No limit' },
          { head: '', cell: (w) => canChange && <WindowForm window={w} /> },
        ]}
      />
      <div style={{ height: 28 }} />
      <PageHead title={`Holidays in ${year}`} note="We are closed on these days.">
        <a href={`/ops/calendar?city=${city}&year=${year + 1}`}>Next year</a>
        {canChange && <HolidayForm city={city} />}
      </PageHead>
      <DataTable
        rows={holidays}
        rowKey={(h) => h.day}
        empty="None yet."
        columns={[
          { head: 'Day', cell: (h) => plainShortDay(h.day) },
          { head: 'Name', cell: (h) => h.name },
          {
            head: '',
            cell: (h) =>
              canChange && (
                <ActionButton quiet action={removeHoliday.bind(null, city, h.day)}>
                  Remove
                </ActionButton>
              ),
          },
        ]}
      />
    </>
  );
}

function WindowForm({ window: w }: { window: ServiceWindow }) {
  const key = { city: w.city, service: w.service, weekday: w.weekday };
  return (
    <DialogForm
      quiet
      small
      open="Change"
      title={`${SERVICE[w.service]}, ${WEEKDAYS[w.weekday]}`}
      submit="Save"
      action={setWindow.bind(null, key)}
    >
      <div className="pair">
        <Field
          name="opens_at"
          label="Opens"
          input={{ type: 'time', required: true, defaultValue: short(w.opens_at) }}
        />
        <Field
          name="closes_at"
          label="Closes"
          input={{ type: 'time', required: true, defaultValue: short(w.closes_at) }}
        />
      </div>
      <div className="pair">
        <Field
          name="cutoff_at"
          label="Book before (optional)"
          input={{ type: 'time', defaultValue: w.cutoff_at ? short(w.cutoff_at) : undefined }}
        />
        <Field
          name="capacity"
          label="Deliveries at most (optional)"
          input={{ type: 'number', min: 0, defaultValue: w.capacity ?? undefined }}
        />
      </div>
    </DialogForm>
  );
}

function HolidayForm({ city }: { city: City }) {
  return (
    <DialogForm
      open="Add a day"
      title="Add a day"
      submit="Add"
      action={addHoliday.bind(null, city)}
    >
      <Field name="day" label="Day" input={{ type: 'date', required: true }} />
      <Field name="name" label="Name" input={{ required: true, minLength: 2 }} />
    </DialogForm>
  );
}
