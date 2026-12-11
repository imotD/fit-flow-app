// Fit Flow — Kondisi REST: hitung mundur, preview berikutnya, WeightStepper besar.
import { WeightStepper } from '../../components/WeightStepper.js';
import type { ActiveWorkoutUi } from '../../viewmodels/activeWorkoutMappers.js';
import './activeWorkoutControls.css';

export interface RestPhaseProps {
  ui: ActiveWorkoutUi;
  onSkipRest: () => void;
  onWeightChange: (next: number) => void;
}

export function RestPhase(props: RestPhaseProps) {
  const { ui, onSkipRest, onWeightChange } = props;
  return (
    <view className="active active__rest">
      <view className="active__rest-header">
        <text className="active__rest-eyebrow">ISTIRAHAT</text>
        <text className="active__rest-workout">{ui.workoutName}</text>
      </view>
      <text className="active__countdown" data-testid="active-countdown">{ui.restSecondsLabel}</text>
      <view className="active__next-card">
        <text className="active__next-label">BERIKUTNYA</text>
        <text className="active__next-name">{ui.next.name}</text>
        <text className="active__next-set">{ui.next.setLabel}</text>
      </view>
      <view className="active__weight">
        <WeightStepper valueKg={ui.weightKg} label={ui.weightLabel === 'DUMBBELL' ? 'DUMBBELL' : 'KG'} onChange={onWeightChange} />
      </view>
      <view className="active__skip-rest" data-testid="active-skip-rest" bindtap={onSkipRest}>
        <text className="active__skip-rest-text">Lewati Istirahat ›</text>
      </view>
    </view>
  );
}
