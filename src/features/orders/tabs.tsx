import Link from 'next/link';
import { ORDER_GROUPS } from '@/lib/labels';
import { withParams, type SearchParams } from '@/lib/url';
import { groupOf } from './query';

export function OrderTabs(props: {
  path: string;
  params: SearchParams;
  counts?: Record<string, number>;
}) {
  const current = groupOf(props.params).key;
  return (
    <nav className="tabs" aria-label="Status">
      {ORDER_GROUPS.map((g) => (
        <Link
          key={g.key}
          aria-current={g.key === current ? 'page' : undefined}
          href={withParams(props.path, props.params, {
            show: g.key === 'all' ? undefined : g.key,
            cursor: undefined,
          })}
        >
          {g.text}
          {props.counts && ` (${props.counts[g.key] ?? 0})`}
        </Link>
      ))}
    </nav>
  );
}
