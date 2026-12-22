import { PageHead } from '@/components/ui';
import { Exports, type Report } from '@/features/shop/exports';
import { get } from '@/lib/api/client';
import type { ExportFile } from '@/lib/api/types';
import { requireMerchant } from '@/lib/auth';
import { TIMEZONE } from '@/lib/dates';

export const metadata = { title: 'Reports' };

export default async function ReportsPage() {
  const { shop } = await requireMerchant();
  const [reports, files] = await Promise.all([
    get<Report[]>('/v2/reports'),
    get<ExportFile[]>('/v2/exports'),
  ]);
  return (
    <>
      <PageHead title="Reports" note="Files stay here for seven days." />
      <Exports reports={reports} files={files} zone={TIMEZONE[shop.city]} />
    </>
  );
}
