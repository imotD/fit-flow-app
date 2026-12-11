// Fit Flow — WorkoutEditorView fullscreen presentasional (PBI-1.4, DESIGN §4.5).
// State edit lokal useState (slicing mock); callback onSave/onChange ke parent.

import { useState } from '@lynx-js/react';
import { Button } from '@lynx-js/lynx-ui';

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
  onSave: () => void;
  onChange?: (next: EditorExercise[]) => void;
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
  const { data, exerciseOptions, onBack, onSave, onChange } = props;
  const [items, setItems] = useState<EditorExercise[]>(data.exercises);
  const [sheetOpen, setSheetOpen] = useState(false);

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
      <EditorHeader onBack={onBack} onSave={onSave} />
      <scroll-view className="editor__content" scroll-orientation="vertical">
        <view className="editor__content-inner">
          <view className="editor__name-card">
            <text className="editor__name-icon">✎</text>
            <input
              className="editor__name-input"
              placeholder={data.name}
            />
          </view>

          {items.map((exercise, index) => (
            <EditorExerciseCard
              key={exercise.id}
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
        <Button className="editor__save-full" onClick={onSave}>
          <text className="editor__save-full-text">Simpan Workout</text>
        </Button>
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
