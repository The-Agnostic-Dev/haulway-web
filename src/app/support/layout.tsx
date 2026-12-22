import type { ReactNode } from 'react';
import { Shell } from '@/components/shell';
import { requireStaff } from '@/lib/auth';
import { SUPPORT_NAV } from '@/lib/nav';

export default async function SupportLayout({ children }: { children: ReactNode }) {
  const user = await requireStaff();
  return (
    <Shell user={user} root="/support" groups={SUPPORT_NAV}>
      {children}
    </Shell>
  );
}
