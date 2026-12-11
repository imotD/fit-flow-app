// Fit Flow — ActiveWorkoutView fullscreen 3 kondisi (PBI-1.4/2.4, DESIGN §4.6).
// Tap-layer = sibling z-index 10; tombol aksi di sibling z-index 20. Presentational.

import type { Exercise } from '../../models/workout.js';
import type { ActiveWorkoutUi, UiPhase } from '../../viewmodels/activeWorkoutMappers.js';

import { ActiveStage } from './ActiveStage.js';
import { PausedControls } from './PausedControls.js';
import { RestPhase } from './RestPhase.js';
import './activeWorkout.css';
import './activeWorkoutControls.css';

export interface ActiveWorkoutViewProps {
  phase: UiPhase;
  ui: ActiveWorkoutUi;
  images: Exercise['images'];
  onPause: () => void;
  onResume: () => void;
  onFinishSet: () => void;
  onSkipExercise: () => void;
  onToggleMute: () => void;
  onFinish: () => void;
  onSkipRest: () => void;
  onWeightChange: (next: number) => void;
}

export function ActiveWorkoutView(props: ActiveWorkoutViewProps) {
  const { phase, ui, images, onPause, onResume, onFinishSet, onSkipExercise, onToggleMute, onFinish, onSkipRest, onWeightChange } = props;
  if (phase === 'rest') {
    return <RestPhase ui={ui} onSkipRest={onSkipRest} onWeightChange={onWeightChange} />;
  }
  return (
    <view className="active">
      <ActiveStage ui={ui} images={images} onFinish={onFinish} />
      {phase === 'active' && (
        <view className="active__tap-layer" data-testid="active-tap-layer" bindtap={onPause} />
      )}
      {phase === 'paused' && (
        <PausedControls ui={ui} onResume={onResume} onFinishSet={onFinishSet} onSkipExercise={onSkipExercise} onToggleMute={onToggleMute} />
      )}
    </view>
  );
}
