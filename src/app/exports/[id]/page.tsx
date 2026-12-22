import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';

/** Our emails link here. The files are on the page with reports. */
export default async function ExportPage() {
  const user = await currentUser();
  redirect(user.kind === 'staff' ? '/ops/reports' : '/m/reports');
}
