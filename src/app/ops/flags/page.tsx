import { DialogForm } from '@/components/confirm-button';
import { Check, Field } from '@/components/form';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { CITY_OPTIONS } from '@/features/ops/options';
import { setFlag } from '@/features/ops/setup-actions';
import { get } from '@/lib/api/client';
import type { Flag } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_NAME, TIMEZONE, dayAndTime } from '@/lib/dates';
import { fromBps } from '@/lib/money';

export const metadata = { title: 'Features' };

export default async function FlagsPage() {
  const user = await requireStaff();
  const flags = await get<Flag[]>('/v2/ops/flags');
  return (
    <>
      <PageHead title="Features" note="Switch new things on for some shops first." />
      <DataTable
        rows={flags}
        rowKey={(f) => f.key}
        empty="No features."
        columns={[
          {
            head: 'Feature',
            cell: (f) => (
              <>
                <code>{f.key}</code>
                <div className="muted small">{f.description}</div>
              </>
            ),
          },
          {
            head: 'Status',
            cell: (f) => (
              <Badge tone={f.enabled ? 'good' : 'neutral'}>{f.enabled ? 'On' : 'Off'}</Badge>
            ),
          },
          { head: 'Shops', num: true, cell: (f) => fromBps(f.rollout_bps) },
          {
            head: 'Cities',
            cell: (f) => (f.cities.length ? f.cities.map((c) => CITY_NAME[c]).join(', ') : 'All'),
          },
          { head: 'Changed', cell: (f) => dayAndTime(f.updated_at, TIMEZONE.lagos) },
          {
            head: '',
            cell: (f) =>
              hasRole(user) && (
                <DialogForm
                  quiet
                  small
                  open="Change"
                  title={f.key}
                  submit="Save"
                  action={setFlag.bind(null, f.key)}
                >
                  <Check name="enabled" label="On" defaultChecked={f.enabled} />
                  <Field
                    name="rollout"
                    errorName="rollout_bps"
                    label="Percent of shops"
                    input={{
                      type: 'number',
                      min: 0,
                      max: 100,
                      step: 1,
                      defaultValue: f.rollout_bps / 100,
                    }}
                  />
                  <fieldset className="field">
                    <legend className="label">Only in (none means everywhere)</legend>
                    {CITY_OPTIONS.map((c) => (
                      <label className="check" key={c.value}>
                        <input
                          type="checkbox"
                          name="cities"
                          value={c.value}
                          defaultChecked={f.cities.includes(c.value)}
                        />
                        {c.text}
                      </label>
                    ))}
                  </fieldset>
                </DialogForm>
              ),
          },
        ]}
      />
    </>
  );
}
