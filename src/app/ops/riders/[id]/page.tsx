import Link from 'next/link';
import { DialogForm } from '@/components/confirm-button';
import { Field, SelectField } from '@/components/form';
import { Card, Facts, Notice, PageHead, StatusBadge } from '@/components/ui';
import { changeRider, setRiderStatus } from '@/features/ops/actions';
import { AuditList } from '@/features/ops/audit-list';
import { IncidentForm } from '@/features/ops/incident-form';
import { CITY_OPTIONS, VEHICLE_OPTIONS } from '@/features/ops/options';
import { RiderDocuments } from '@/features/ops/rider-documents';
import { StatusForm } from '@/features/ops/status-form';
import { get } from '@/lib/api/client';
import type { RiderDetail } from '@/lib/api/ops-types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_CURRENCY, CITY_NAME, TIMEZONE, fullDay, plainShortDay } from '@/lib/dates';
import { words } from '@/lib/labels';
import { money, shortMoney } from '@/lib/money';

export const metadata = { title: 'Rider' };

export default async function RiderPage(props: PageProps<'/ops/riders/[id]'>) {
  const [{ id }, user] = await Promise.all([props.params, requireStaff()]);
  const rider = await get<RiderDetail>(`/v2/ops/riders/${id}`);
  const manages = hasRole(user, 'ops');
  const zone = TIMEZONE[rider.city];
  const currency = CITY_CURRENCY[rider.city];
  const earned = rider.earnings.reduce((sum, d) => sum + d.total_minor, 0);
  const best = Math.max(1, ...rider.earnings.map((d) => d.total_minor));
  return (
    <>
      <PageHead
        title={
          <span className="row">
            {rider.name} <StatusBadge status={rider.status} />
          </span>
        }
        note={`${CITY_NAME[rider.city]}, since ${fullDay(rider.created_at, zone)}`}
      >
        <Link className="button quiet" href={`/ops/orders?rider=${id}&city=${rider.city}`}>
          Deliveries
        </Link>
        <Link className="button quiet" href={`/ops/cash/${id}`}>
          Cash
        </Link>
        {manages && (
          <DialogForm
            quiet
            open="Change"
            title="Change rider"
            submit="Save"
            action={changeRider.bind(null, id)}
          >
            <SelectField
              name="vehicle_type"
              label="Vehicle"
              options={VEHICLE_OPTIONS}
              select={{ defaultValue: rider.vehicle_type }}
            />
            <Field
              name="plate_number"
              label="Plate number"
              input={{ defaultValue: rider.plate_number ?? '' }}
            />
            <SelectField
              name="city"
              label="City"
              options={CITY_OPTIONS}
              select={{ defaultValue: rider.city }}
            />
          </DialogForm>
        )}
        {hasRole(user, 'ops', 'support') && <IncidentForm city={rider.city} riderId={id} />}
        {manages && (
          <StatusForm id={id} name={rider.name} status={rider.status} action={setRiderStatus} />
        )}
      </PageHead>
      {rider.missing_documents.length > 0 && (
        <p>
          <Notice tone="warn">
            Still needed: {rider.missing_documents.map(words).join(', ')}.
          </Notice>
        </p>
      )}
      <div className="columns">
        <div className="stack">
          <RiderDocuments documents={rider.documents} canReview={manages} />
          <Card title={`Earned in ${rider.earnings.length} days: ${money(earned, currency)}`}>
            <div className="bars" role="img" aria-label={`Earned ${money(earned, currency)}`}>
              {rider.earnings.map((d) => (
                <div
                  key={d.day}
                  style={{ height: `${(100 * d.total_minor) / best}%` }}
                  title={`${plainShortDay(d.day)}: ${shortMoney(d.total_minor, currency)}, ${d.trips} trips`}
                />
              ))}
            </div>
          </Card>
          <Card title="Ratings">
            {rider.ratings.length === 0 && <p className="muted">None yet.</p>}
            <ul className="timeline">
              {rider.ratings.map((r) => (
                <li key={r.id}>
                  <span aria-label={`${r.stars} stars`}>{'★'.repeat(r.stars)}</span>{' '}
                  <span className="muted small">{r.code}</span>
                  <div className="small">{r.tags.map(words).join(', ')}</div>
                  {r.comment && <div>{r.comment}</div>}
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="stack">
          <Card title="Details">
            <Facts
              items={[
                ['Phone', rider.phone],
                ['Email', rider.email],
                ['Vehicle', words(rider.vehicle_type)],
                ['Plate', rider.plate_number],
                [
                  'Rating',
                  rider.ratings_count ? `${rider.rating} (${rider.ratings_count})` : 'None',
                ],
              ]}
            />
          </Card>
          <Card title="Changes">
            <AuditList entries={rider.audit} zone={zone} />
          </Card>
        </div>
      </div>
    </>
  );
}
