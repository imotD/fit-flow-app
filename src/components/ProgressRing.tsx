// Fit Flow — Circular progress ring conic-gradient (DESIGN v1.0 §4 Hero Card).
// Lynx mendukung conic-gradient sejak 3.6; SVG tidak tersedia di ReactLynx.

import './ProgressRing.css';

export interface ProgressRingProps {
  /** 0–100; di-clamp. */
  percent: number;
  size?: number;
  /** Angka pusat, default percent bulat. */
  centerLabel?: string;
  testId?: string;
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function ProgressRing(props: ProgressRingProps) {
  const { percent, size = 76, centerLabel, testId } = props;
  const pct = clampPercent(percent);
  const track = 'conic-gradient(var(--brand-primary)'
    + ` ${pct}%, var(--ring-track-on-primary) 0%)`;
  return (
    <view
      className="progress-ring"
      data-testid={testId}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: track,
      }}
    >
      <view className="progress-ring__inner">
        <text className="progress-ring__value">
          {centerLabel ?? `${Math.round(pct)}%`}
        </text>
      </view>
    </view>
  );
}
