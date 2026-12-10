// Fit Flow — ActiveWorkoutView fullscreen 3 kondisi (PBI-1.4, DESIGN §4.6).
// BlindTapOverlay = sibling z-index 10; tombol aksi di sibling z-index 20.

import type { MockActive } from '../../data/mockFullscreen.js';
import type { Exercise } from '../../models/workout.js';

import { ActiveStage } from './ActiveStage.js';
import { PausedControls } from './PausedControls.js';
import { RestPhase } from './RestPhase.js';
import './activeWorkout.css';
import './activeWorkoutControls.css';

export type ActivePhase = 'active' | 'paused' | 'rest';

export interface ActiveWorkoutViewProps {
  phase: ActivePhase;
  data: MockActive;
  images?: Exercise['images'];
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
  const {
    phase,
    data,
    images,
    onPause,
    onResume,
    onFinishSet,
    onSkipExercise,
    onToggleMute,
    onFinish,
    onSkipRest,
    onWeightChange,
  } = props;

  if (phase === 'rest') {
    return (
      <RestPhase data={data} onSkipRest={onSkipRest} onWeightChange={onWeightChange} />
    );
  }

  return (
    <view className="active">
      <ActiveStage data={data} images={images ?? null} onFinish={onFinish} />
      {phase === 'active' && (
        <view
          className="active__tap-layer"
          data-testid="active-tap-layer"
          bindtap={onPause}
        />
      )}
      {phase === 'paused' && (
        <PausedControls
          data={data}
          onResume={onResume}
          onFinishSet={onFinishSet}
          onSkipExercise={onSkipExercise}
          onToggleMute={onToggleMute}
        />
      )}
    </view>
  );
}
