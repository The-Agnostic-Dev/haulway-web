import Link from 'next/link';
import { withParams, type SearchParams } from '@/lib/url';

/** Lists go forward with a cursor. "Back to the start" is enough for going back. */
export function Pager(props: { path: string; params: SearchParams; next: string | null }) {
  const started = Boolean(props.params.cursor);
  if (!started && !props.next) return null;
  return (
    <nav className="pager" aria-label="Pages">
      {started ? (
        <Link href={withParams(props.path, props.params, { cursor: undefined })}>
          Back to the start
        </Link>
      ) : (
        <span />
      )}
      {props.next && (
        <Link href={withParams(props.path, props.params, { cursor: props.next })}>Next page</Link>
      )}
    </nav>
  );
}
