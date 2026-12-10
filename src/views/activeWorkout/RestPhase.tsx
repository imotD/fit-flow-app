// Fit Flow — Kondisi REST: hitung mundur, preview berikutnya, WeightStepper besar.

import { WeightStepper } from '../../components/WeightStepper.js';
import type { MockActive } from '../../data/mockFullscreen.js';

import './activeWorkoutControls.css';

export interface RestPhaseProps {
  data: MockActive;
  onSkipRest: () => void;
  onWeightChange: (next: number) => void;
}

export function RestPhase(props: RestPhaseProps) {
  const { data, onSkipRest, onWeightChange } = props;
  return (
    <view className="active active__rest">
      <view className="active__rest-header">
        <text className="active__rest-eyebrow">ISTIRAHAT</text>
        <text className="active__rest-workout">{data.workoutName}</text>
      </view>

      <text className="active__countdown" data-testid="active-countdown">
        {data.restSecondsLabel}
      </text>

      <view className="active__next-card">
        <text className="active__next-label">BERIKUTNYA</text>
        <text className="active__next-name">{data.next.name}</text>
        <text className="active__next-set">{data.next.setLabel}</text>
      </view>

      <view className="active__weight">
        <WeightStepper valueKg={data.weightKg} label={data.weightLabel} onChange={onWeightChange} />
      </view>

      <view className="active__skip-rest" data-testid="active-skip-rest" bindtap={onSkipRest}>
        <text className="active__skip-rest-text">Lewati Istirahat ›</text>
      </view>
    </view>
  );
}
