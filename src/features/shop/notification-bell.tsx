'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { AppNotification } from '@/lib/api/types';
import { relative } from '@/lib/dates';
import { markNotificationsRead } from './actions';

export function NotificationBell({ unread, items }: { unread: number; items: AppNotification[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="linkbutton" onClick={() => dialog.current?.showModal()}>
        {unread > 0 ? `Messages (${unread})` : 'Messages'}
      </button>
      <dialog ref={dialog}>
        <div className="between">
          <h2>Messages</h2>
          <button className="button quiet small" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        {items.length === 0 && <p className="muted">Nothing new.</p>}
        <ul className="timeline">
          {items.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <div>{item.body}</div>
              <span className="muted small" suppressHydrationWarning>
                {relative(item.created_at)}
              </span>{' '}
              {item.order_id && (
                <Link href={`/m/orders/${item.order_id}`} onClick={() => dialog.current?.close()}>
                  Open the delivery
                </Link>
              )}
            </li>
          ))}
        </ul>
        {unread > 0 && (
          <form action={markNotificationsRead}>
            <button className="linkbutton">Mark all as read</button>
          </form>
        )}
      </dialog>
    </>
  );
}
