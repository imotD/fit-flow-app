// Fit Flow — Router fullscreen mock (PBI-1.4): 4 view nyata + phase demo lokal.
// Wiring data nyata menyusul di Sprint 2/3; komponen tetap presentasional.

import { useState } from '@lynx-js/react';

import type { FullscreenRoute } from '../viewmodels/navigationReducer.js';
import {
  MOCK_ACTIVE,
  MOCK_EDITOR_WORKOUT,
  MOCK_EXERCISE_OPTIONS,
  MOCK_SUMMARY,
  MOCK_WORKOUT_DETAIL,
} from '../data/mockFullscreen.js';

import { ActiveWorkoutView } from './activeWorkout/ActiveWorkoutView.js';
import type { ActivePhase } from './activeWorkout/ActiveWorkoutView.js';
import { SessionSummaryView } from './sessionSummary/SessionSummaryView.js';
import { WorkoutDetailView } from './workoutDetail/WorkoutDetailView.js';
import { WorkoutEditorView } from './workoutEditor/WorkoutEditorView.js';

export interface FullscreenRouterProps {
  current: FullscreenRoute;
  onPushScreen: (screen: FullscreenRoute) => void;
  onBack: () => void;
}

const NOOP = (): void => undefined;

export function FullscreenRouter(props: FullscreenRouterProps) {
  const { current, onPushScreen, onBack } = props;
  const [phase, setPhase] = useState<ActivePhase>('active');

  if (current === 'workoutDetail') {
    return (
      <WorkoutDetailView
        data={MOCK_WORKOUT_DETAIL}
        onBack={onBack}
        onEdit={() => onPushScreen('workoutEditor')}
        onDuplicate={() => onPushScreen('workoutEditor')}
        onStart={() => onPushScreen('activeWorkout')}
      />
    );
  }

  if (current === 'workoutEditor') {
    return (
      <WorkoutEditorView
        data={MOCK_EDITOR_WORKOUT}
        exerciseOptions={MOCK_EXERCISE_OPTIONS}
        onBack={onBack}
        onSave={onBack}
      />
    );
  }

  if (current === 'activeWorkout') {
    return (
      <ActiveWorkoutView
        phase={phase}
        data={MOCK_ACTIVE}
        onPause={() => setPhase('paused')}
        onResume={() => setPhase('active')}
        onFinishSet={() => setPhase('rest')}
        onSkipExercise={() => setPhase('active')}
        onToggleMute={NOOP}
        onFinish={() => onPushScreen('sessionSummary')}
        onSkipRest={() => setPhase('active')}
        onWeightChange={NOOP}
      />
    );
  }

  return (
    <SessionSummaryView data={MOCK_SUMMARY} onWeightChange={NOOP} onSave={onBack} />
  );
}
