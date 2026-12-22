import { PageHead } from '@/components/ui';
import { Exports, type Report } from '@/features/shop/exports';
import { get } from '@/lib/api/client';
import type { ExportFile } from '@/lib/api/types';
import { TIMEZONE } from '@/lib/dates';

export const metadata = { title: 'Reports' };

export default async function OpsReportsPage() {
  const [reports, files] = await Promise.all([
    get<Report[]>('/v2/reports'),
    get<ExportFile[]>('/v2/exports'),
  ]);
  return (
    <>
      <PageHead title="Reports" note="Files stay here for seven days." />
      <Exports reports={reports} files={files} zone={TIMEZONE.lagos} city="lagos" />
    </>
  );
}
