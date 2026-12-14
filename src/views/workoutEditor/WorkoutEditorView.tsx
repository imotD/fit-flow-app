// Fit Flow — WorkoutEditorView fullscreen presentasional (PBI-1.4, DESIGN §4.5).
// State edit lokal useState; onSave menerima draft { name, exercises } ke parent.

import { useState } from '@lynx-js/react';

import { AppButton } from '../../components/AppButton.js';
import type { EditorDraftInit } from '../../data/editorConfig.js';
import type {
  EditorExercise,
  ExerciseOption,
  MockEditorWorkout,
} from '../../data/mockFullscreen.js';

import { EditorExerciseCard } from './EditorExerciseCard.js';
import { EditorHeader } from './EditorHeader.js';
import { ExercisePickerSheet } from './ExercisePickerSheet.js';
import './workoutEditor.css';
import './workoutEditorSheet.css';

export interface WorkoutEditorViewProps {
  data: MockEditorWorkout;
  exerciseOptions: ExerciseOption[];
  onBack: () => void;
  onSave: (draft: EditorDraftInit) => void;
  onChange?: (next: EditorExercise[]) => void;
  errorMessage?: string | null;
}

function newExercise(option: ExerciseOption): EditorExercise {
  return {
    id: option.id,
    name: option.name,
    sets: 3,
    reps: 12,
    weightKg: null,
    tempo: '2-0-2',
    restSec: 60,
  };
}

export function WorkoutEditorView(props: WorkoutEditorViewProps) {
  const { data, exerciseOptions, onBack, onSave, onChange, errorMessage = null } = props;
  const [name, setName] = useState<string>(data.name);
  const [items, setItems] = useState<EditorExercise[]>(data.exercises);
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleSave = () => {
    onSave({ name, exercises: items });
  };

  const commit = (next: EditorExercise[]) => {
    setItems(next);
    onChange?.(next);
  };

  const updateAt = (index: number, patch: Partial<EditorExercise>) => {
    commit(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const moveAt = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) {
      return;
    }
    const next = [...items];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    commit(next);
  };

  const removeAt = (index: number) => commit(items.filter((_, i) => i !== index));

  const addExercise = (option: ExerciseOption) => {
    commit([...items, newExercise(option)]);
    setSheetOpen(false);
  };

  return (
    <view className="editor">
      <EditorHeader onBack={onBack} />
      <scroll-view className="editor__content" scroll-orientation="vertical">
        <view className="editor__content-inner">
          <view className="editor__name-card">
            <text className="editor__name-icon">✎</text>
            <input
              className="editor__name-input"
              value={name}
              placeholder="Nama workout"
              bindinput={(e) => setName(e.detail.value)}
            />
          </view>

          {errorMessage !== null && <text className="editor__error">{errorMessage}</text>}

          {items.map((exercise, index) => (
            <EditorExerciseCard
              key={`${exercise.id}-${index}`}
              exercise={exercise}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onUpdate={(patch) => updateAt(index, patch)}
              onMoveUp={() => moveAt(index, -1)}
              onMoveDown={() => moveAt(index, 1)}
              onRemove={() => removeAt(index)}
            />
          ))}

          <view
            className="editor__add"
            data-testid="editor-add"
            bindtap={() => setSheetOpen(true)}
          >
            <text className="editor__add-text">+ Tambah Gerakan</text>
          </view>
        </view>
      </scroll-view>

      <view className="editor__footer">
        <AppButton className="editor__save-full" onClick={handleSave}>
          <text className="editor__save-full-text">Simpan Workout</text>
        </AppButton>
      </view>

      {sheetOpen && (
        <ExercisePickerSheet
          options={exerciseOptions}
          onSelect={addExercise}
          onClose={() => setSheetOpen(false)}
          onCreateCustom={() => {
            // ponytail: sheet gerakan custom nyata di Sprint 2; no-op sekarang.
          }}
        />
      )}
    </view>
  );
}
