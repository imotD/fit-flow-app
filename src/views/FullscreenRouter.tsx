// Fit Flow — Router fullscreen (PBI-2.3): Detail & Editor wired ke VM.
// Active/summary tetap mock (Sprint 3). Komponen tetap presentasional.

import { useState } from '@lynx-js/react';

import type { FullscreenRoute } from '../viewmodels/navigationReducer.js';
import { readSelection, selectEditor } from '../viewmodels/selectionStore.js';
import { useWorkoutDetailVM } from '../viewmodels/useWorkoutDetailVM.js';
import { useWorkoutEditorVM } from '../viewmodels/useWorkoutEditorVM.js';
import { MOCK_ACTIVE, MOCK_SUMMARY } from '../data/mockFullscreen.js';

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

function WorkoutDetailRoute(props: {
  onEdit: () => void;
  onDuplicate: () => void;
  onStart: () => void;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const { onEdit, onDuplicate, onStart, onBack, onDeleted } = props;
  const workoutId = readSelection().detailWorkoutId;
  const vm = useWorkoutDetailVM(workoutId);
  if (vm.data === null) return <view className="wdetail" />;
  return (
    <WorkoutDetailView
      data={vm.data}
      onBack={onBack}
      onEdit={onEdit}
      onDuplicate={onDuplicate}
      onDelete={() => {
        void vm.remove().then((removed) => {
          if (removed) onDeleted();
        });
      }}
      onStart={onStart}
    />
  );
}

function WorkoutEditorRoute(props: {
  onBack: () => void;
  onSaved: () => void;
}) {
  const { onBack, onSaved } = props;
  const target = readSelection().editorTarget;
  const vm = useWorkoutEditorVM(target);
  return (
    <WorkoutEditorView
      data={vm.data}
      exerciseOptions={vm.exerciseOptions}
      onBack={onBack}
      onSave={() => {
        void vm.save(vm.data).then((id) => {
          if (id !== null) onSaved();
        });
      }}
    />
  );
}

export function FullscreenRouter(props: FullscreenRouterProps) {
  const { current, onPushScreen, onBack } = props;
  const [phase, setPhase] = useState<ActivePhase>('active');
  const selection = readSelection();

  if (current === 'workoutDetail') {
    return (
      <WorkoutDetailRoute
        onBack={onBack}
        onEdit={() => {
          selectEditor({ mode: 'edit', workoutId: selection.detailWorkoutId });
          onPushScreen('workoutEditor');
        }}
        onDuplicate={() => {
          selectEditor({ mode: 'copy', workoutId: selection.detailWorkoutId });
          onPushScreen('workoutEditor');
        }}
        onStart={() => onPushScreen('activeWorkout')}
        onDeleted={onBack}
      />
    );
  }

  if (current === 'workoutEditor') {
    return <WorkoutEditorRoute onBack={onBack} onSaved={onBack} />;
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
