// Fit Flow — Grafik garis tipis CSS (DESIGN v1.0 §4 Tren Berat).
// SVG tidak didukung Lynx; polyline dibuat dari segmen view absolut
// yang dirotasi (transform: rotate) — pilihan teraman di ReactLynx.

import './LineChart.css';

export interface LinePoint {
  x: number;
  y: number;
}

export interface LineSegment {
  left: number;
  top: number;
  width: number;
  angleDeg: number;
}

export interface LineChartProps {
  values: number[];
  width?: number;
  height?: number;
  testId?: string;
}

const PADDING = 8;
const THICKNESS = 3;

/** Titik grafik murni: x merata, y dibalik (nilai tinggi = atas). */
export function buildLinePoints(values: number[], width: number, height: number): LinePoint[] {
  const n = values.length;
  if (n === 0) {
    return [];
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const innerW = width - PADDING * 2;
  const innerH = height - PADDING * 2;
  return values.map((value, i) => ({
    x: PADDING + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW),
    y: PADDING + (span === 0 ? innerH / 2 : ((max - value) / span) * innerH),
  }));
}

/** Segmen antar titik: panjang & sudut dari pusat (screen y ke bawah). */
export function buildLineSegments(values: number[], width: number, height: number): LineSegment[] {
  const points = buildLinePoints(values, width, height);
  const segments: LineSegment[] = [];
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1]!; // eslint-disable-line @typescript-eslint/no-non-null-assertion
    const b = points[i]!; // eslint-disable-line @typescript-eslint/no-non-null-assertion
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    segments.push({
      left: (a.x + b.x) / 2 - Math.hypot(dx, dy) / 2,
      top: (a.y + b.y) / 2 - THICKNESS / 2,
      width: Math.hypot(dx, dy),
      angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
    });
  }
  return segments;
}

export function LineChart(props: LineChartProps) {
  const { values, width = 280, height = 96, testId } = props;
  const segments = buildLineSegments(values, width, height);
  return (
    <view
      className="line-chart"
      data-testid={testId}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {segments.map((seg, i) => (
        <view
          key={i}
          className="line-chart__seg"
          style={{
            left: `${seg.left}px`,
            top: `${seg.top}px`,
            width: `${seg.width}px`,
            height: `${THICKNESS}px`,
            transform: `rotate(${seg.angleDeg}deg)`,
          }}
        />
      ))}
      {buildLinePoints(values, width, height).map((pt, i) => (
        <view
          key={`pt-${i}`}
          className="line-chart__dot"
          style={{ left: `${pt.x - 3}px`, top: `${pt.y - 3}px` }}
        />
      ))}
    </view>
  );
}
