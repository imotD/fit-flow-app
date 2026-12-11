// Fit Flow — Daftar gerakan summary + koreksi cepat beban (dumbbell / BW).
// WeightStepper dipakai apa adanya; tombol di kontainer z-20 (bukan blind-tap).

import type { SummaryExercise } from '../../data/mockFullscreen.js';
import { WeightStepper } from '../../components/WeightStepper.js';

export interface SummaryExerciseListProps {
  exercises: SummaryExercise[];
  onWeightChange: (id: string, kg: number) => void;
}

const STEP_KG = 0.5;

function ExerciseRow(props: {
  exercise: SummaryExercise;
  onWeightChange: (id: string, kg: number) => void;
}) {
  const { exercise, onWeightChange } = props;
  return (
    <view className="summary__item">
      <text className="summary__item-name">{exercise.name}</text>
      {exercise.label === 'BW' ? (
        <view className="summary__bw">
          <text className="summary__bw-text">BW</text>
        </view>
      ) : (
        <view className="summary__stepper">
          <WeightStepper
            valueKg={exercise.weightKg}
            stepKg={STEP_KG}
            label="KG"
            onChange={(next) => onWeightChange(exercise.id, next)}
          />
        </view>
      )}
    </view>
  );
}

export function SummaryExerciseList(props: SummaryExerciseListProps) {
  const { exercises, onWeightChange } = props;
  return (
    <view className="summary__list">
      {exercises.map((exercise) => (
        <ExerciseRow
          key={exercise.id}
          exercise={exercise}
          onWeightChange={onWeightChange}
        />
      ))}
    </view>
  );
}
