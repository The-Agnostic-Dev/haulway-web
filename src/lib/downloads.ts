/** Files of the API that a signed-in person may download through us. */
const ALLOWED = [
  /^wallet\/statement\.csv$/,
  /^bulk-uploads\/template\.csv$/,
  /^payouts\/[\w-]+\/lines\.csv$/,
  /^invoices\/[\w-]+\/lines\.csv$/,
  /^exports\/[\w-]+\/download$/,
  /^reports\/[\w-]+\.csv$/,
  /^ops\/payouts\/batch$/,
];

export function downloadPath(parts: string[]): string | null {
  const path = parts.join('/');
  return ALLOWED.some((pattern) => pattern.test(path)) ? `/v2/${path}` : null;
}
