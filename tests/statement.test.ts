import { describe, expect, it } from 'vitest';
import { statementFile } from '@/features/money/statement';

describe('statementFile', () => {
  it('keeps the chosen kind', () => {
    expect(statementFile('topup', '2026-12-01', '2026-12-31')).toBe(
      '/files/wallet/statement.csv?kind=topup&from=2026-12-01&to=2026-12-31',
    );
  });

  it('leaves kind out when it is undefined', () => {
    const file = statementFile(undefined, '2026-12-01', '2026-12-31');
    expect(file).toBe('/files/wallet/statement.csv?from=2026-12-01&to=2026-12-31');
    expect(file).not.toContain('kind=');
  });

  it('leaves kind out when it is empty', () => {
    expect(statementFile('', '2026-12-01', '2026-12-31')).not.toContain('kind=');
  });
});
