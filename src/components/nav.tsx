'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isCurrent, type NavGroup } from '@/lib/nav';

export function Nav({ groups, root }: { groups: NavGroup[]; root: string }) {
  const path = usePathname();
  return (
    <>
      {groups.map((group) => (
        <div key={group.title ?? 'first'}>
          {group.title && <div className="group">{group.title}</div>}
          <nav aria-label={group.title ?? 'Main'}>
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(path, item.href, root) ? 'page' : undefined}
              >
                {item.text}
              </Link>
            ))}
          </nav>
        </div>
      ))}
    </>
  );
}
