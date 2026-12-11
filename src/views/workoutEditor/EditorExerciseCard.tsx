// Fit Flow — Kartu gerakan editor: urutkan, hapus, 3 stepper, tempo & istirahat.

import { SegmentedToggle } from '../../components/SegmentedToggle.js';
import type { SegmentedOption } from '../../components/SegmentedToggle.js';
import type {
  EditorExercise,
  EditorRestSec,
  EditorTempo,
} from '../../data/mockFullscreen.js';

import { EditorStepper } from './EditorStepper.js';
import './workoutEditorCard.css';

export interface EditorExerciseCardProps {
  exercise: EditorExercise;
  isFirst: boolean;
  isLast: boolean;
  onUpdate: (patch: Partial<EditorExercise>) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

type RestValue = '30' | '60' | '90' | '120';

const TEMPO_OPTIONS: SegmentedOption<EditorTempo>[] = [
  { value: '2-0-2', label: '2-0-2' },
  { value: '3-1-2', label: '3-1-2' },
  { value: '2-1-2', label: '2-1-2' },
  { value: '2-0-4', label: '2-0-4' },
];

const REST_OPTIONS: SegmentedOption<RestValue>[] = [
  { value: '30', label: '30"' },
  { value: '60', label: '60"' },
  { value: '90', label: '90"' },
  { value: '120', label: '120"' },
];

function toRestSec(next: RestValue): EditorRestSec {
  return next === '30' ? 30 : next === '60' ? 60 : next === '90' ? 90 : 120;
}

export function EditorExerciseCard(props: EditorExerciseCardProps) {
  const { exercise, isFirst, isLast, onUpdate, onMoveUp, onMoveDown, onRemove } = props;
  const restValue = String(exercise.restSec) as RestValue;
  return (
    <view className="editor__card" data-testid={`editor-card-${exercise.id}`}>
      <view className="editor__card-head">
        <view className="editor__card-icon">
          <text className="editor__card-icon-text">▣</text>
        </view>
        <text className="editor__card-name">{exercise.name}</text>
        <view className="editor__move-col">
          <view
            className={isFirst ? 'editor__small-btn editor__small-btn--off' : 'editor__small-btn'}
            bindtap={onMoveUp}
          >
            <text className="editor__small-symbol">↑</text>
          </view>
          <view
            className={isLast ? 'editor__small-btn editor__small-btn--off' : 'editor__small-btn'}
            bindtap={onMoveDown}
          >
            <text className="editor__small-symbol">↓</text>
          </view>
        </view>
        <view className="editor__delete" bindtap={onRemove}>
          <text className="editor__delete-symbol">✕</text>
        </view>
      </view>

      <view className="editor__steppers">
        <EditorStepper
          label="SET"
          value={exercise.sets}
          min={1}
          max={20}
          step={1}
          display="int"
          onChange={(next) => onUpdate({ sets: next })}
        />
        <EditorStepper
          label="REP"
          value={exercise.reps}
          min={1}
          max={20}
          step={1}
          display="int"
          onChange={(next) => onUpdate({ reps: next })}
        />
        <EditorStepper
          label="BEBAN"
          value={exercise.weightKg}
          min={0}
          max={500}
          step={0.5}
          display="kg"
          onChange={(next) => onUpdate({ weightKg: next })}
        />
      </view>

      <text className="editor__picker-label">TEMPO</text>
      <SegmentedToggle
        options={TEMPO_OPTIONS}
        value={exercise.tempo}
        onChange={(next) => onUpdate({ tempo: next })}
      />
      <text className="editor__picker-label">ISTIRAHAT</text>
      <SegmentedToggle
        options={REST_OPTIONS}
        value={restValue}
        onChange={(next) => onUpdate({ restSec: toRestSec(next) })}
      />
    </view>
  );
}
