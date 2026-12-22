import type { AuditEntry } from '@/lib/api/ops-types';
import { dayAndTime } from '@/lib/dates';
import { words } from '@/lib/labels';

export function AuditList({ entries, zone }: { entries: AuditEntry[]; zone: string }) {
  if (entries.length === 0) return <p className="muted">No changes yet.</p>;
  return (
    <ul className="timeline">
      {entries.map((entry) => (
        <li key={entry.id}>
          {words(entry.action)}
          <div className="muted small">
            {dayAndTime(entry.created_at, zone)} by {entry.actor_name ?? 'the system'}
          </div>
          {typeof entry.after?.reason === 'string' && (
            <div className="small">{entry.after.reason}</div>
          )}
        </li>
      ))}
    </ul>
  );
}
