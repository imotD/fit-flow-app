// Fit Flow — Router fullscreen (PBI-2.4): Detail/Editor/Active wired ke VM.

import { useEffect } from '@lynx-js/react';

import type { FullscreenRoute } from '../viewmodels/navigationReducer.js';
import { readSelection, selectEditor } from '../viewmodels/selectionStore.js';
import { useWorkoutDetailVM } from '../viewmodels/useWorkoutDetailVM.js';
import { useWorkoutEditorVM } from '../viewmodels/useWorkoutEditorVM.js';
import { useActiveWorkoutVM } from '../viewmodels/useActiveWorkoutVM.js';
import { useSessionSummaryVM } from '../viewmodels/useSessionSummaryVM.js';

import { ActiveWorkoutView } from './activeWorkout/ActiveWorkoutView.js';
import { SessionSummaryView } from './sessionSummary/SessionSummaryView.js';
import { WorkoutDetailView } from './workoutDetail/WorkoutDetailView.js';
import { WorkoutEditorView } from './workoutEditor/WorkoutEditorView.js';

export interface FullscreenRouterProps {
  current: FullscreenRoute;
  onPushScreen: (screen: FullscreenRoute) => void;
  onBack: () => void;
}

function WorkoutDetailRoute(props: { onEdit: () => void; onDuplicate: () => void; onStart: () => void; onBack: () => void; onDeleted: () => void }) {
  const { onEdit, onDuplicate, onStart, onBack, onDeleted } = props;
  const workoutId = readSelection().detailWorkoutId;
  const vm = useWorkoutDetailVM(workoutId);
  if (vm.data === null) return <view className="wdetail" />;
  return <WorkoutDetailView data={vm.data} onBack={onBack} onEdit={onEdit} onDuplicate={onDuplicate} onDelete={() => { void vm.remove().then((r) => { if (r) onDeleted(); }); }} onStart={onStart} />;
}

function WorkoutEditorRoute(props: { onBack: () => void; onSaved: () => void }) {
  const { onBack, onSaved } = props;
  const vm = useWorkoutEditorVM(readSelection().editorTarget);
  return <WorkoutEditorView data={vm.data} exerciseOptions={vm.exerciseOptions} onBack={onBack} onSave={() => { void vm.save(vm.data).then((id) => { if (id !== null) onSaved(); }); }} />;
}

function ActiveWorkoutRoute(props: { onSummary: () => void }) {
  const { onSummary } = props;
  const vm = useActiveWorkoutVM(readSelection().detailWorkoutId);
  const showSummary = vm.ui?.showSummary ?? false;
  useEffect(() => {
    if (showSummary) onSummary();
  }, [showSummary, onSummary]);
  if (vm.ui === null) return <view className="active" />;
  return (
    <ActiveWorkoutView
      phase={vm.phase} ui={vm.ui} images={vm.images}
      onPause={vm.onPause} onResume={vm.onResume} onFinishSet={vm.onFinishSet}
      onSkipExercise={vm.onSkipExercise} onToggleMute={vm.onToggleMute}
      onFinish={vm.onFinish} onSkipRest={vm.onSkipRest} onWeightChange={vm.onWeightChange}
    />
  );
}

function SessionSummaryRoute(props: { onDone: () => void }) {
  const { onDone } = props;
  const vm = useSessionSummaryVM();
  if (vm.data === null) return <view className="summary" />;
  return (
    <SessionSummaryView
      data={vm.data}
      errorMessage={vm.errorMessage}
      onWeightChange={vm.onWeightChange}
      onSave={() => {
        void vm.onSave().then((saved) => {
          if (saved) onDone();
        });
      }}
    />
  );
}

export function FullscreenRouter(props: FullscreenRouterProps) {
  const { current, onPushScreen, onBack } = props;
  const selection = readSelection();
  if (current === 'workoutDetail') {
    return <WorkoutDetailRoute onBack={onBack} onEdit={() => { selectEditor({ mode: 'edit', workoutId: selection.detailWorkoutId }); onPushScreen('workoutEditor'); }} onDuplicate={() => { selectEditor({ mode: 'copy', workoutId: selection.detailWorkoutId }); onPushScreen('workoutEditor'); }} onStart={() => onPushScreen('activeWorkout')} onDeleted={onBack} />;
  }
  if (current === 'workoutEditor') return <WorkoutEditorRoute onBack={onBack} onSaved={onBack} />;
  if (current === 'activeWorkout') return <ActiveWorkoutRoute onSummary={() => onPushScreen('sessionSummary')} />;
  return <SessionSummaryRoute onDone={onBack} />;
}
