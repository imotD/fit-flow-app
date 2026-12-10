import { describe, expect, test } from 'vitest';

import { buildLinePoints, buildLineSegments } from '../LineChart.js';

const W = 280;
const H = 96;

describe('LineChart — geometri segmen CSS (pengganti SVG Lynx)', () => {
  test('n titik menghasilkan n-1 segmen + titik dalam batas', () => {
    const values = [78.4, 78.1, 77.6, 77.2, 76.8, 76.5];
    const points = buildLinePoints(values, W, H);
    const segments = buildLineSegments(values, W, H);

    expect(points).toHaveLength(values.length);
    expect(segments).toHaveLength(values.length - 1);
    for (const point of points) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(W);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(H);
    }
    for (const seg of segments) {
      expect(seg.width).toBeGreaterThan(0);
    }
  });

  test('nilai menurun: garis miring ke bawah (sudut positif, y layar ke bawah)', () => {
    const segments = buildLineSegments([10, 5], W, H);
    expect(segments[0]?.angleDeg).toBeGreaterThan(0);
  });

  test('nilai naik: sudut negatif; nilai rata: sudut mendekati 0', () => {
    expect(buildLineSegments([5, 10], W, H)[0]?.angleDeg).toBeLessThan(0);
    expect(buildLineSegments([7, 7], W, H)[0]?.angleDeg).toBeCloseTo(0);
  });

  test('kasus tepi: kosong -> tanpa titik; 1 nilai -> titik tengah tanpa segmen', () => {
    expect(buildLinePoints([], W, H)).toHaveLength(0);
    expect(buildLineSegments([], W, H)).toHaveLength(0);

    const single = buildLinePoints([42], W, H);
    expect(single).toHaveLength(1);
    expect(single[0]?.x).toBeCloseTo(W / 2);
    expect(single[0]?.y).toBeCloseTo(H / 2);
    expect(buildLineSegments([42], W, H)).toHaveLength(0);
  });

  test('semua nilai sama: garis datar di tengah', () => {
    const points = buildLinePoints([3, 3, 3], W, H);
    expect(points[0]?.y).toBeCloseTo(H / 2);
    expect(points[2]?.y).toBeCloseTo(H / 2);
  });
});
