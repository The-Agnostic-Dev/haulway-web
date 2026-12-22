export interface Point {
  lat: number;
  lng: number;
}

/** The middle of an area, by its corners weighted with their surface. */
export function centre(polygon: [number, number][]): Point {
  let area = 0;
  let lat = 0;
  let lng = 0;
  polygon.forEach(([y1, x1], i) => {
    const [y2, x2] = polygon[(i + 1) % polygon.length]!;
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    lat += (y1 + y2) * cross;
    lng += (x1 + x2) * cross;
  });
  if (Math.abs(area) < 1e-12) {
    const [first] = polygon;
    return { lat: first?.[0] ?? 0, lng: first?.[1] ?? 0 };
  }
  return { lat: lat / (3 * area), lng: lng / (3 * area) };
}

/** Whether a point lies within a polygon of [lat, lng] corners. */
export function inside(point: Point, polygon: [number, number][]): boolean {
  let found = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i]!;
    const [yj, xj] = polygon[j]!;
    if (
      (xi > point.lng) !== (xj > point.lng) &&
      point.lat < ((yj - yi) * (point.lng - xi)) / (xj - xi) + yi
    ) {
      found = !found;
    }
  }
  return found;
}

/** Fits points into a drawing of the given size, with north at the top. */
export function fit(points: Point[], width: number, height: number, margin = 24) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const middle = {
    lat: (Math.min(...lats) + Math.max(...lats)) / 2,
    lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
  };
  const spanLat = Math.max(0.004, Math.max(...lats) - Math.min(...lats));
  const spanLng = Math.max(0.004, Math.max(...lngs) - Math.min(...lngs));
  const scale = Math.min((width - 2 * margin) / spanLng, (height - 2 * margin) / spanLat);
  return (p: Point) => ({
    x: width / 2 + (p.lng - middle.lng) * scale,
    y: height / 2 - (p.lat - middle.lat) * scale,
  });
}

/** "6.5095, 3.3711", as copied from a map app. */
export function parsePoint(text: string): Point | null {
  const match = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text);
  if (!match) return null;
  const point = { lat: Number(match[1]), lng: Number(match[2]) };
  return Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 ? point : null;
}
