import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="center stack">
      <h1>This page does not exist</h1>
      <p>The link may be old, or the item was removed.</p>
      <Link href="/">Go to the start page</Link>
    </div>
  );
}
