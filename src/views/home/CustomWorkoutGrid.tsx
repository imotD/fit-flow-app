// Fit Flow — "Workout kamu": grid 2 kolom + CTA dashed Buat Workout.

import type { WorkoutCardData } from '../../data/mockViews.js';

import './workouts.css';

export interface CustomWorkoutGridProps {
  workouts: WorkoutCardData[];
  onOpenWorkout: (id: string) => void;
  onCreateWorkout: () => void;
}

const TINT_CLASS: Record<WorkoutCardData['tint'], string> = {
  blue: 'home__workout-icon home__workout-icon--blue',
  amber: 'home__workout-icon home__workout-icon--amber',
  brand: 'home__workout-icon home__workout-icon--brand',
};

export function CustomWorkoutGrid(props: CustomWorkoutGridProps) {
  const { workouts, onOpenWorkout, onCreateWorkout } = props;
  return (
    <view className="home__grid">
      {workouts.map((workout) => (
        <view
          key={workout.id}
          className="home__grid-card"
          data-testid={`custom-${workout.id}`}
          bindtap={() => onOpenWorkout(workout.id)}
        >
          <view className={TINT_CLASS[workout.tint]}>
            <text>{workout.icon}</text>
          </view>
          <text className="home__grid-name">{workout.name}</text>
          <text className="home__grid-meta">
            {`${workout.durationLabel} · ${workout.movementCount} gerakan`}
          </text>
        </view>
      ))}
      <view
        className="home__create-cta"
        data-testid="home-create-workout"
        bindtap={onCreateWorkout}
      >
        <text className="home__create-cta-text">+ Buat Workout</text>
      </view>
    </view>
  );
}
