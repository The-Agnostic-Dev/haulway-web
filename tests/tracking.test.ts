import { describe, expect, it } from 'vitest';
import { cleanCode } from '@/features/tracking/track-form';
import { etaText } from '@/features/tracking/view';
import type { PublicTracking } from '@/lib/api/types';
import { pickLocale, translator } from '@/lib/i18n/messages';

const delivery: PublicTracking = {
  code: 'HW-ABCD-1234',
  status: 'in_transit',
  sender: 'GreenBasket',
  recipient_first_name: 'Ama',
  dropoff: { address: '1 Oxford Street', lat: 5.55, lng: -0.18 },
  pickup: { lat: 5.56, lng: -0.19 },
  currency: 'GHS',
  cod_minor: 0,
  scheduled_for: null,
  eta: { at: '2026-12-22T14:05:00Z', minutes: 12, basis: 'live' },
  rider: null,
  position: null,
  timeline: [],
  received_by: null,
  can_rate: false,
};
const en = translator('en');

describe('tracking', () => {
  it.each(['hw-abcd-1234', 'HW ABCD 1234', 'abcd1234', ' HWABCD1234 '])(
    'reads the code %s',
    (code) => expect(cleanCode(code)).toBe('HW-ABCD-1234'),
  );

  it('says when the rider comes', () => {
    expect(etaText(delivery, en, 'Africa/Accra')).toBe('Arrives around 14:05');
  });

  it('says who took it', () => {
    const done: PublicTracking = {
      ...delivery,
      status: 'delivered',
      eta: null,
      received_by: 'Kojo',
      timeline: [{ status: 'delivered', label: 'Delivered', at: '2026-12-22T14:01:00Z' }],
    };
    expect(etaText(done, en, 'Africa/Accra')).toBe('Delivered at 22 Dec, 14:01. Received by Kojo.');
  });

  it('picks the language', () => {
    expect(pickLocale('sw', 'fr')).toBe('sw');
    expect(pickLocale(undefined, 'de-DE,fr;q=0.8,en;q=0.5')).toBe('fr');
    expect(pickLocale('xx', null)).toBe('en');
  });

  it('fills in the words', () => {
    expect(translator('fr')('hello', { name: 'Ama' })).toBe('Bonjour Ama');
  });
});
