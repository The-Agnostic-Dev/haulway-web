'use client';

import { useState, useTransition, type ReactNode } from 'react';
import type { FormState } from '@/lib/form';

/** One press, no form. The message shows up next to the button when it fails. */
export function ActionButton(props: {
  action: () => Promise<FormState | void>;
  children: ReactNode;
  danger?: boolean;
  quiet?: boolean;
}) {
  const [busy, start] = useTransition();
  const [message, setMessage] = useState<string>();
  const look = ['button', 'small', props.danger && 'danger', props.quiet && 'quiet'];
  return (
    <>
      <button
        type="button"
        className={look.filter(Boolean).join(' ')}
        disabled={busy}
        onClick={() => start(async () => setMessage((await props.action())?.message))}
      >
        {props.children}
      </button>
      {message && (
        <span role="alert" className="small">
          {message}
        </span>
      )}
    </>
  );
}
