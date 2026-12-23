import { describe, expect, it } from 'vitest';
import { downloadPath } from '@/lib/downloads';
import { readParams, safeNext, withParams } from '@/lib/url';

describe('addresses', () => {
  it('keeps the filters that are set', () => {
    const params = { q: 'ada', show: 'moving', cursor: 'abc' };
    expect(withParams('/m/orders', params, { cursor: undefined })).toBe(
      '/m/orders?q=ada&show=moving',
    );
    expect(withParams('/m/orders', {}, {})).toBe('/m/orders');
  });

  it('takes the first of a repeated filter', async () => {
    expect(await readParams(Promise.resolve({ q: ['a', 'b'] }))).toEqual({ q: 'a' });
  });

  it.each(['//evil.example', '/\\evil.example', 'https://evil.example', '', undefined])(
    'does not leave the site for %s',
    (next) => expect(safeNext(next, '/m')).toBe('/m'),
  );

  it('goes on to a page of ours', () => {
    expect(safeNext('/m/orders?q=1', '/m')).toBe('/m/orders?q=1');
  });
});

describe('downloads', () => {
  it('lets known files through', () => {
    expect(downloadPath(['payouts', 'pyt_1', 'lines.csv'])).toBe('/v2/payouts/pyt_1/lines.csv');
    expect(downloadPath(['wallet', 'statement.csv'])).toBe('/v2/wallet/statement.csv');
    expect(downloadPath(['ops', 'payouts', 'NGN', '2026-01-02.csv'])).toBe(
      '/v2/ops/payouts/NGN/2026-01-02.csv',
    );
  });

  it('refuses the rest', () => {
    expect(downloadPath(['me'])).toBeNull();
    expect(downloadPath(['payouts', '..', 'lines.csv'])).toBeNull();
    expect(downloadPath(['ops', 'cash'])).toBeNull();
    expect(downloadPath(['ops', 'payouts', 'NGN'])).toBeNull();
    expect(downloadPath(['ops', 'payouts', 'NGN', '2026-01-02.csv', 'x'])).toBeNull();
    expect(downloadPath(['ops', 'payouts', '..', 'x.csv'])).toBeNull();
  });
});
