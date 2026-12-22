import { describe, expect, it } from 'vitest';
import { centre, fit, parsePoint } from '@/lib/geo';

describe('geo', () => {
  it('finds the middle of an area', () => {
    const square: [number, number][] = [
      [0, 0],
      [0, 2],
      [2, 2],
      [2, 0],
    ];
    expect(centre(square).lat).toBeCloseTo(1);
    expect(centre(square).lng).toBeCloseTo(1);
  });

  it('is not pulled to a side with many corners', () => {
    const many: [number, number][] = [
      [0, 0],
      [0, 0.5],
      [0, 1],
      [0, 1.5],
      [0, 2],
      [2, 2],
      [2, 0],
    ];
    expect(centre(many).lat).toBeCloseTo(1);
  });

  it('puts north at the top and keeps everything inside', () => {
    const north = { lat: 6.6, lng: 3.3 };
    const south = { lat: 6.4, lng: 3.5 };
    const place = fit([north, south], 400, 200, 20);
    expect(place(north).y).toBeLessThan(place(south).y);
    expect(place(north).x).toBeLessThan(place(south).x);
    for (const p of [place(north), place(south)]) {
      expect(p.y).toBeGreaterThanOrEqual(19.9);
      expect(p.y).toBeLessThanOrEqual(180.1);
    }
  });

  it('reads a pin', () => {
    expect(parsePoint(' 5.55, -0.18 ')).toEqual({ lat: 5.55, lng: -0.18 });
    expect(parsePoint('95, 3')).toBeNull();
    expect(parsePoint('Yaba')).toBeNull();
  });
});
