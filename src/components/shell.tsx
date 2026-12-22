import Link from 'next/link';
import type { ReactNode } from 'react';
import { signOut } from '@/features/account/actions';
import type { Me } from '@/lib/api/types';
import type { NavGroup } from '@/lib/nav';
import { Nav } from './nav';

export function Shell(props: {
  user: Me;
  groups: NavGroup[];
  root: string;
  top?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="shell">
      <aside className="side">
        <Link href={props.root} className="logo">
          Haulway
        </Link>
        <Nav groups={props.groups} root={props.root} />
      </aside>
      <main className="main">
        <div className="topbar">
          {props.top}
          <Link href="/account">{props.user.full_name}</Link>
          <form action={signOut}>
            <button className="linkbutton">Sign out</button>
          </form>
        </div>
        {props.children}
      </main>
    </div>
  );
}
