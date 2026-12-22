'use client';

import { useRef, useState, useTransition } from 'react';
import type { Candidate } from '@/lib/api/ops-types';
import { distance, words } from '@/lib/labels';
import { assignRider } from './actions';
import { loadCandidates } from './candidates';

export function AssignDialog({ orderId, code }: { orderId: string; code: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [riders, setRiders] = useState<Candidate[]>();
  const [message, setMessage] = useState<string>();
  const [busy, start] = useTransition();

  const open = () => {
    setRiders(undefined);
    setMessage(undefined);
    dialog.current?.showModal();
    start(async () => setRiders(await loadCandidates(orderId)));
  };
  const choose = (riderId: string) =>
    start(async () => {
      const answer = await assignRider(orderId, riderId);
      if (answer.ok) dialog.current?.close();
      setMessage(answer.message);
    });

  return (
    <>
      <button type="button" className="button small" onClick={open}>
        Choose a rider
      </button>
      <dialog ref={dialog}>
        <div className="between">
          <h2>Rider for {code}</h2>
          <button className="button quiet small" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        {message && (
          <p className="notice bad" role="alert">
            {message}
          </p>
        )}
        {!riders && <p className="muted">Looking for riders nearby.</p>}
        {riders?.length === 0 && <p>No rider can take this now.</p>}
        <table>
          <tbody>
            {riders?.map((r) => (
              <tr key={r.rider_id}>
                <td>
                  {r.name}
                  <div className="muted small">
                    {words(r.vehicle_type)}, {distance(r.distance_m)} away, {r.active_orders} on the
                    way
                  </div>
                </td>
                <td className="num">
                  <button
                    className="button small"
                    disabled={busy}
                    onClick={() => choose(r.rider_id)}
                  >
                    Assign
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </dialog>
    </>
  );
}
