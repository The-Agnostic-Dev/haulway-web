import { ActionButton } from '@/components/action-button';
import { DataTable } from '@/components/table';
import { Badge, PageHead } from '@/components/ui';
import { CityTabs } from '@/features/ops/city-tabs';
import { RateCardForm } from '@/features/ops/rate-card-form';
import { surchargeAmount, surchargeRule } from '@/features/ops/rules';
import { switchSurcharge } from '@/features/ops/setup-actions';
import { get } from '@/lib/api/client';
import type { RateCard, Surcharge } from '@/lib/api/ops-types';
import type { Zone } from '@/lib/api/types';
import { hasRole, requireStaff } from '@/lib/auth';
import { CITY_CURRENCY, TIMEZONE, asCity, fullDay } from '@/lib/dates';
import { SERVICE, words } from '@/lib/labels';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Prices' };

const isEnded = (card: RateCard) => card.valid_to !== null && new Date(card.valid_to) < new Date();

export default async function PricingPage(props: PageProps<'/ops/pricing'>) {
  const [user, params] = await Promise.all([requireStaff(), readParams(props.searchParams)]);
  const city = asCity(params.city);
  const [cards, surcharges, zones] = await Promise.all([
    get<RateCard[]>('/v2/ops/rate-cards', { city }),
    get<Surcharge[]>('/v2/ops/surcharges', { city }),
    get<Zone[]>('/v2/zones'),
  ]);
  const finance = hasRole(user, 'finance');
  const zone = TIMEZONE[city];
  const zoneNames = new Map(zones.map((z) => [z.id, z.name]));
  return (
    <>
      <PageHead title="Prices" note="Before VAT.">
        {finance && <RateCardForm city={city} />}
      </PageHead>
      <CityTabs path="/ops/pricing" params={params} city={city} />
      <DataTable
        rows={cards}
        rowKey={(c) => c.id}
        empty="No prices for this city yet."
        columns={[
          {
            head: 'Price list',
            cell: (c) => (
              <span className="row">
                {c.name} {isEnded(c) && <Badge>Ended</Badge>}
              </span>
            ),
          },
          { head: 'Service', cell: (c) => SERVICE[c.service] },
          {
            head: 'Price',
            cell: (c) =>
              `${money(c.base_minor, c.currency)} for ${Number(c.included_km)} km, then ${money(c.per_km_minor, c.currency)} per km`,
          },
          { head: 'At least', num: true, cell: (c) => money(c.minimum_minor, c.currency) },
          {
            head: 'Valid',
            cell: (c) =>
              `From ${fullDay(c.valid_from, zone)}${c.valid_to ? ` to ${fullDay(c.valid_to, zone)}` : ''}`,
          },
          {
            head: '',
            cell: (c) => finance && !c.valid_to && <RateCardForm city={city} from={c} />,
          },
        ]}
      />
      <h2 style={{ margin: '24px 0 12px' }}>Extra charges</h2>
      <DataTable
        rows={surcharges}
        rowKey={(s) => s.id}
        empty="None."
        columns={[
          { head: 'Name', cell: (s) => s.label },
          { head: 'Kind', cell: (s) => words(s.kind) },
          { head: 'When', cell: (s) => surchargeRule(s.rule, zoneNames) },
          { head: 'Extra', num: true, cell: (s) => surchargeAmount(s, CITY_CURRENCY[city]) },
          {
            head: 'Status',
            cell: (s) => (
              <Badge tone={s.is_active ? 'good' : 'neutral'}>{s.is_active ? 'On' : 'Off'}</Badge>
            ),
          },
          {
            head: '',
            cell: (s) =>
              hasRole(user, 'finance', 'ops') && (
                <ActionButton quiet action={switchSurcharge.bind(null, s.id, !s.is_active)}>
                  {s.is_active ? 'Switch off' : 'Switch on'}
                </ActionButton>
              ),
          },
        ]}
      />
    </>
  );
}
