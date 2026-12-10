// Fit Flow — Daftar 3 workout bawaan "Workout untukmu" (DESIGN v1.0 §4).

import type { WorkoutCardData } from '../../data/mockViews.js';

import './workouts.css';

export interface BuiltInWorkoutListProps {
  workouts: WorkoutCardData[];
  onOpenWorkout: (id: string) => void;
}

const TINT_CLASS: Record<WorkoutCardData['tint'], string> = {
  blue: 'home__workout-icon home__workout-icon--blue',
  amber: 'home__workout-icon home__workout-icon--amber',
  brand: 'home__workout-icon home__workout-icon--brand',
};

export function BuiltInWorkoutList(props: BuiltInWorkoutListProps) {
  const { workouts, onOpenWorkout } = props;
  return (
    <view className="home__list">
      {workouts.map((workout) => (
        <view
          key={workout.id}
          className="home__workout-row"
          data-testid={`builtin-${workout.id}`}
          bindtap={() => onOpenWorkout(workout.id)}
        >
          <view className={TINT_CLASS[workout.tint]}>
            <text>{workout.icon}</text>
          </view>
          <view className="home__workout-col">
            <text className="home__workout-name">{workout.name}</text>
            <text className="home__workout-meta">
              {`${workout.categoryLabel} · ${workout.durationLabel} · ${workout.movementCount} gerakan · ${workout.setCount} set`}
            </text>
          </view>
          <view className="home__play">
            <text className="home__play-icon">▶</text>
          </view>
        </view>
      ))}
    </view>
  );
}
