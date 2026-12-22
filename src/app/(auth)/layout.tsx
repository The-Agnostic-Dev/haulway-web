import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="center stack">
      <Link href="/" style={{ fontWeight: 700, textDecoration: 'none' }}>
        Haulway
      </Link>
      {children}
    </main>
  );
}
