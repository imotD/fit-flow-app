// Fit Flow — Kartu Goal Berat Badan (DESIGN v1.0 §4 SettingsView).
// Progress bar horizontal ungu: (start - current) / (start - target).

import './settings.css';

export interface WeightGoalCardProps {
  startWeightKg: number;
  targetWeightKg: number;
  currentWeightKg: number;
}

/** 80 -> "80,0 kg" (konvensi desimal koma). */
function formatKg(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} kg`;
}

function progressPercent(start: number, target: number, current: number): number {
  const total = start - target;
  if (Math.abs(total) < 0.01) {
    return 0;
  }
  const pct = ((start - current) / total) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

export function WeightGoalCard(props: WeightGoalCardProps) {
  const { startWeightKg, targetWeightKg, currentWeightKg } = props;
  const percent = progressPercent(startWeightKg, targetWeightKg, currentWeightKg);
  return (
    <view data-testid="weight-goal-card">
      <view className="goal__row">
        <text className="goal__label">Berat awal</text>
        <text className="goal__value">{formatKg(startWeightKg)}</text>
      </view>
      <view className="goal__row">
        <text className="goal__label">Berat target</text>
        <text className="goal__value">{formatKg(targetWeightKg)}</text>
      </view>
      <view className="goal__bar">
        <view
          className="goal__bar-fill"
          style={{ width: `${percent}%` }}
          data-testid="goal-bar-fill"
        />
      </view>
      <text className="goal__hint">Sekarang {formatKg(currentWeightKg)} · Tanpa batas waktu</text>
    </view>
  );
}
