// Fit Flow — Daftar gerakan bernomor 01–05 dengan badge tempo.

import type { DetailExercise } from '../../data/mockFullscreen.js';

export interface ExerciseListProps {
  exercises: DetailExercise[];
}

export function ExerciseList(props: ExerciseListProps) {
  const { exercises } = props;
  return (
    <view className="wdetail__list">
      <text className="wdetail__section">URUTAN GERAKAN</text>
      {exercises.map((exercise) => (
        <view key={exercise.index} className="wdetail__item">
          <text className="wdetail__index">{exercise.index}</text>
          <view className="wdetail__item-col">
            <text className="wdetail__item-name">{exercise.name}</text>
            <text className="wdetail__item-meta">{exercise.setRepLabel}</text>
          </view>
          <view className="wdetail__tempo">
            <text className="wdetail__tempo-text">{exercise.tempoLabel}</text>
          </view>
        </view>
      ))}
    </view>
  );
}
