import { withParams } from '@/lib/url';

export function statementFile(kind: string | undefined, from: string, to: string): string {
  return withParams('/files/wallet/statement.csv', {}, { kind, from, to });
}
