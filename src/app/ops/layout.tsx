import type { ReactNode } from 'react';
import { Shell } from '@/components/shell';
import type { StaffRole } from '@/lib/api/types';
import { requireStaff } from '@/lib/auth';
import { opsNav } from '@/lib/nav';

export default async function OpsLayout({ children }: { children: ReactNode }) {
  const user = await requireStaff();
  return (
    <Shell user={user} root="/ops" groups={opsNav(user.role as StaffRole)}>
      {children}
    </Shell>
  );
}
