import type { Board } from '@/lib/api/ops-types';
import { fit } from '@/lib/geo';

export function BoardMap({ board }: { board: Board }) {
  const riders = board.riders.flatMap((r) =>
    r.lat !== null && r.lng !== null ? [{ ...r, lat: r.lat, lng: r.lng }] : [],
  );
  const stores = board.orders.map((o) => ({ lat: o.store_lat, lng: o.store_lng }));
  if (riders.length + stores.length === 0) return null;
  const place = fit([...riders, ...stores], 720, 320);
  return (
    <svg
      className="map"
      viewBox="0 0 720 320"
      role="img"
      aria-label={`${riders.length} riders and ${stores.length} pickups`}
    >
      {board.orders.map((order) => {
        const at = place({ lat: order.store_lat, lng: order.store_lng });
        return (
          <rect
            key={order.id}
            x={at.x - 5}
            y={at.y - 5}
            width={10}
            height={10}
            fill={order.rider_id ? 'var(--info)' : 'var(--bad)'}
          >
            <title>{`${order.code}, ${order.store_name}`}</title>
          </rect>
        );
      })}
      {riders.map((rider) => {
        const at = place(rider);
        return (
          <circle
            key={rider.id}
            cx={at.x}
            cy={at.y}
            r={7}
            fill={rider.active_orders ? 'var(--info)' : 'var(--good)'}
            opacity={rider.is_fresh ? 1 : 0.35}
          >
            <title>{rider.name}</title>
          </circle>
        );
      })}
    </svg>
  );
}
