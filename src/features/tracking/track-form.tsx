import { redirect } from 'next/navigation';

/** "hw abcd 1234" is good enough. */
export function cleanCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const match = /^(HW)?([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(raw);
  return match ? `HW-${match[2]}-${match[3]}` : raw;
}

async function find(form: FormData) {
  'use server';
  const code = cleanCode(String(form.get('code') ?? ''));
  redirect(code ? `/t/${encodeURIComponent(code)}` : '/');
}

export function TrackForm() {
  return (
    <form action={find} className="lookup">
      <input name="code" aria-label="Delivery code" placeholder="HW-ABCD-1234" required />
      <button className="button">Track</button>
    </form>
  );
}
