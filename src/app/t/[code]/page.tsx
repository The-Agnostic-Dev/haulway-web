import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Refresher } from '@/components/refresher';
import { Badge, Card } from '@/components/ui';
import { RouteMap } from '@/features/tracking/map';
import { RatingForm } from '@/features/tracking/rating';
import { TrackForm, cleanCode } from '@/features/tracking/track-form';
import { etaText, isMoving } from '@/features/tracking/view';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/error';
import type { PublicTracking } from '@/lib/api/types';
import { ZONE_OF, clockTime, dayAndTime, relative } from '@/lib/dates';
import { env } from '@/lib/env';
import { pickLocale, translator, type MessageKey } from '@/lib/i18n/messages';
import { ORDER_STATUS } from '@/lib/labels';
import { money } from '@/lib/money';
import { readParams } from '@/lib/url';

export const metadata: Metadata = {
  title: 'Track your delivery',
  robots: { index: false, follow: false },
};

async function load(code: string): Promise<PublicTracking | null> {
  try {
    const path = `/v2/track/${encodeURIComponent(code)}`;
    return (await api<{ data: PublicTracking }>(path, { anonymous: true })).data;
  } catch (error) {
    if (error instanceof ApiError && [404, 422].includes(error.status)) return null;
    throw error;
  }
}

const RATING_TEXTS: MessageKey[] = [
  'rate_title',
  'rate_send',
  'rate_thanks',
  'rate_comment',
  'tag.on_time',
  'tag.polite',
  'tag.careful',
  'tag.late',
  'tag.rude',
  'tag.damaged',
  'tag.hard_to_reach',
];

export default async function TrackingPage(props: PageProps<'/t/[code]'>) {
  const [{ code }, params, head] = await Promise.all([
    props.params,
    readParams(props.searchParams),
    headers(),
  ]);
  const locale = pickLocale(params.lang, head.get('accept-language'));
  const t = translator(locale);
  const delivery = await load(cleanCode(decodeURIComponent(code)));
  if (!delivery) {
    return (
      <main className="center stack" lang={locale}>
        <h1>{t('not_found')}</h1>
        <p>{t('try_code')}</p>
        <TrackForm />
      </main>
    );
  }
  const zone = ZONE_OF[delivery.currency];
  const { rider, position } = delivery;
  return (
    <main className="track stack" lang={locale}>
      {isMoving(delivery.status) && <Refresher seconds={env.trackingPollSeconds} />}
      <header>
        <p className="muted">{t('hello', { name: delivery.recipient_first_name })}</p>
        <h1>{t('title', { sender: delivery.sender })}</h1>
        <div className="row">
          <Badge tone={ORDER_STATUS[delivery.status].tone}>{t(`status.${delivery.status}`)}</Badge>
          <span className="muted small">{delivery.code}</span>
        </div>
      </header>
      <p>
        <strong>{etaText(delivery, t, zone)}</strong>
      </p>
      {delivery.cod_minor > 0 && isMoving(delivery.status) && (
        <p className="notice warn">
          {t('pay_cash', { amount: money(delivery.cod_minor, delivery.currency) })}
        </p>
      )}
      {position && (
        <Card>
          <RouteMap
            pickup={delivery.pickup}
            dropoff={delivery.dropoff}
            rider={position}
            label={t('last_seen', { time: clockTime(position.recorded_at, zone) })}
          />
          <p className="muted small">{t('last_seen', { time: relative(position.recorded_at) })}</p>
        </Card>
      )}
      {rider && (
        <Card title={t('rider')}>
          <div className="between">
            <span>
              {rider.first_name}, {rider.plate_number} ★ {rider.rating.toFixed(1)}
            </span>
            <span className="muted">{rider.phone}</span>
          </div>
        </Card>
      )}
      {delivery.can_rate && (
        <Card>
          <RatingForm
            code={delivery.code}
            texts={Object.fromEntries(RATING_TEXTS.map((key) => [key, t(key)]))}
          />
        </Card>
      )}
      <Card title={t('progress')}>
        <ol className="timeline">
          {delivery.timeline.toReversed().map((step) => (
            <li key={step.status + step.at}>
              {t(`status.${step.status}`)}{' '}
              <span className="muted small">{dayAndTime(step.at, zone)}</span>
            </li>
          ))}
        </ol>
      </Card>
      <p className="muted small">{t('help', { phone: env.supportPhone })}</p>
    </main>
  );
}
