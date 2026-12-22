import { fit, type Point } from '@/lib/geo';

/** A simple drawing instead of a map with tiles: cheap on mobile data. */
export function RouteMap(props: {
  pickup: Point;
  dropoff: Point;
  rider?: Point | null;
  label: string;
}) {
  const points = [props.pickup, props.dropoff, ...(props.rider ? [props.rider] : [])];
  const place = fit(points, 480, 240, 36);
  const [from, to] = [place(props.pickup), place(props.dropoff)];
  const rider = props.rider && place(props.rider);
  return (
    <svg className="map" viewBox="0 0 480 240" role="img" aria-label={props.label}>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        strokeDasharray="4 6"
        stroke="currentColor"
        opacity={0.4}
      />
      <circle cx={from.x} cy={from.y} r={7} fill="none" stroke="currentColor" strokeWidth={3} />
      <rect x={to.x - 7} y={to.y - 7} width={14} height={14} fill="currentColor" />
      {rider && (
        <circle
          cx={rider.x}
          cy={rider.y}
          r={10}
          fill="var(--brand)"
          stroke="#fff"
          strokeWidth={3}
        />
      )}
    </svg>
  );
}
