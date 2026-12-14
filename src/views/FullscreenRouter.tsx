// Fit Flow — Router fullscreen (PBI-2.4): Detail/Editor/Active wired ke VM.

import { useEffect } from '@lynx-js/react';

import type { EditorDraftInit } from '../data/editorConfig.js';
import type { FullscreenRoute } from '../viewmodels/navigationReducer.js';
import { readSelection, selectDetail, selectEditor } from '../viewmodels/selectionStore.js';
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
  defaultMuted?: boolean;
  onPushScreen: (screen: FullscreenRoute) => void;
  onBack: () => void;
  onResetStack: () => void;
}

function WorkoutDetailRoute(props: { onEdit: () => void; onDuplicate: () => void; onStart: () => void; onBack: () => void; onDeleted: () => void }) {
  const { onEdit, onDuplicate, onStart, onBack, onDeleted } = props;
  const workoutId = readSelection().detailWorkoutId;
  const vm = useWorkoutDetailVM(workoutId);
  if (vm.data === null) return <view className="wdetail" />;
  return <WorkoutDetailView data={vm.data} onBack={onBack} onEdit={onEdit} onDuplicate={onDuplicate} onDelete={() => { void vm.remove().then((r) => { if (r) onDeleted(); }); }} onStart={onStart} />;
}

function WorkoutEditorRoute(props: { onBack: () => void; onSaved: (id: string) => void }) {
  const { onBack, onSaved } = props;
  const target = readSelection().editorTarget;
  const vm = useWorkoutEditorVM(target);
  if (vm.loading) return <view className="editor" />;
  const handleSave = (draft: EditorDraftInit) => {
    void vm.save(draft).then((id) => {
      if (id !== null) onSaved(id);
    });
  };
  return <WorkoutEditorView data={vm.data} exerciseOptions={vm.exerciseOptions} errorMessage={vm.errorMessage} onBack={onBack} onSave={handleSave} />;
}

function ActiveWorkoutRoute(props: { defaultMuted: boolean; onSummary: () => void }) {
  const { defaultMuted, onSummary } = props;
  const selection = readSelection();
  const vm = useActiveWorkoutVM(selection.detailWorkoutId, undefined, {
    defaultMuted,
    resumeDraft: selection.resumeDraft,
  });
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
  if (vm.data === null) {
    const label = vm.loading ? 'Memuat…' : `Gagal memuat: ${vm.errorMessage ?? ''}`;
    return (
      <view className="summary">
        <text className="summary__error">{label}</text>
      </view>
    );
  }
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
  const { current, defaultMuted = false, onPushScreen, onBack, onResetStack } = props;
  const selection = readSelection();
  if (current === 'workoutDetail') {
    return <WorkoutDetailRoute onBack={onBack} onEdit={() => { selectEditor({ mode: 'edit', workoutId: selection.detailWorkoutId }); onPushScreen('workoutEditor'); }} onDuplicate={() => { selectEditor({ mode: 'copy', workoutId: selection.detailWorkoutId }); onPushScreen('workoutEditor'); }} onStart={() => onPushScreen('activeWorkout')} onDeleted={onBack} />;
  }
  if (current === 'workoutEditor') {
    return (
      <WorkoutEditorRoute
        onBack={onBack}
        onSaved={(id) => {
          if (selection.editorTarget.mode === 'copy') selectDetail(id);
          onBack();
        }}
      />
    );
  }
  if (current === 'activeWorkout') return <ActiveWorkoutRoute defaultMuted={defaultMuted} onSummary={() => onPushScreen('sessionSummary')} />;
  return <SessionSummaryRoute onDone={onResetStack} />;
}
