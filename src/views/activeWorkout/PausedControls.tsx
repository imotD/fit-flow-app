// Fit Flow — Kondisi PAUSED: pill DIJEDA + bottom sheet 4 tombol 2×2 (64px).
import { AppButton } from '../../components/AppButton.js';
import type { ActiveWorkoutUi } from '../../viewmodels/activeWorkoutMappers.js';
import './activeWorkoutControls.css';

export interface PausedControlsProps {
  ui: ActiveWorkoutUi;
  onResume: () => void;
  onFinishSet: () => void;
  onSkipExercise: () => void;
  onToggleMute: () => void;
}

export function PausedControls(props: PausedControlsProps) {
  const { ui, onResume, onFinishSet, onSkipExercise, onToggleMute } = props;
  return (
    <>
      <view className="active__paused-pill" data-testid="active-paused">
        <text className="active__paused-pill-text">DIJEDA</text>
      </view>
      <view className="active__sheet" data-testid="active-sheet">
        <text className="active__sheet-title">Latihan dijeda</text>
        <view className="active__sheet-row">
          <AppButton className="active__sheet-btn active__sheet-btn--primary" onClick={onResume}>
            <text className="active__sheet-btn-text active__sheet-btn-text--on">Lanjut</text>
          </AppButton>
          <AppButton className="active__sheet-btn" onClick={onFinishSet}>
            <text className="active__sheet-btn-text">Selesaikan Set</text>
            <text className="active__sheet-btn-sub">{`${ui.currentRep} rep tuntas`}</text>
          </AppButton>
        </view>
        <view className="active__sheet-row">
          <AppButton className="active__sheet-btn" onClick={onSkipExercise}>
            <text className="active__sheet-btn-text">Lewati Gerakan</text>
          </AppButton>
          <AppButton className="active__sheet-btn" onClick={onToggleMute}>
            <text className="active__sheet-btn-text">{`Suara: ${ui.muted ? 'Mute' : 'Aktif'}`}</text>
          </AppButton>
        </view>
      </view>
    </>
  );
}
