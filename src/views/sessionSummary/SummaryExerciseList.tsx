// Fit Flow — Daftar gerakan summary + stepper cepat beban (BW / KG).

import { Button } from '@lynx-js/lynx-ui';

import type { SummaryExercise } from '../../data/mockFullscreen.js';
import { formatKg } from '../../components/WeightStepper.js';

export interface SummaryExerciseListProps {
  exercises: SummaryExercise[];
  onWeightChange: (id: string, kg: number) => void;
}

const STEP_KG = 0.5;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function weightLabel(exercise: SummaryExercise): string {
  if (exercise.weightKg === null || exercise.label === 'BW') {
    return 'BW';
  }
  return `${formatKg(exercise.weightKg)} ${exercise.label}`;
}

export function SummaryExerciseList(props: SummaryExerciseListProps) {
  const { exercises, onWeightChange } = props;
  return (
    <view className="summary__list">
      {exercises.map((exercise) => {
        const minus = () => {
          if (exercise.weightKg === null) {
            return;
          }
          onWeightChange(exercise.id, Math.max(0, round1(exercise.weightKg - STEP_KG)));
        };
        const plus = () => {
          onWeightChange(exercise.id, round1((exercise.weightKg ?? 0) + STEP_KG));
        };
        return (
          <view key={exercise.id} className="summary__item">
            <text className="summary__item-name">{exercise.name}</text>
            <view className="summary__stepper">
              <Button className="summary__step-btn" onClick={minus}>
                <text className="summary__step-sign">−</text>
              </Button>
              <text className="summary__step-value">{weightLabel(exercise)}</text>
              <Button className="summary__step-btn" onClick={plus}>
                <text className="summary__step-sign">+</text>
              </Button>
            </view>
          </view>
        );
      })}
    </view>
  );
}
