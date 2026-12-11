// Fit Flow — Kartu Tren Berat Badan (DESIGN v1.0 §4 Progres).
// Grafik garis CSS murni (SVG tak didukung Lynx) + AppButton + Timbang.

import { AppButton } from '../../components/AppButton.js';

import type { WeightPoint } from '../../data/mockProgress.js';

import { LineChart } from '../../components/LineChart.js';

import './progress.css';

export interface WeightTrendCardProps {
  points: WeightPoint[];
  weeklyAvgLabel: string;
  diffLabel: string;
  onWeighIn: () => void;
}

export function WeightTrendCard(props: WeightTrendCardProps) {
  const { points, weeklyAvgLabel, diffLabel, onWeighIn } = props;
  return (
    <view className="progress__card" data-testid="progress-weight-trend">
      <text className="progress__card-title">Tren Berat Badan</text>
      <view className="trend__top">
        <view className="trend__col">
          <text className="trend__avg" data-testid="weight-avg">
            {weeklyAvgLabel}
          </text>
          <text className="trend__diff">{diffLabel}</text>
        </view>
        <AppButton className="trend__weigh-btn" onClick={onWeighIn}>
          <text className="trend__weigh-text">+ Timbang</text>
        </AppButton>
      </view>
      <view className="trend__spacer" />
      <LineChart values={points.map((point) => point.kg)} testId="weight-line-chart" />
    </view>
  );
}
