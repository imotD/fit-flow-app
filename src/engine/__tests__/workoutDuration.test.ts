import { describe, expect, it } from 'vitest';

import type { Workout } from '../../models/workout.js';
import { estimateWorkoutMinutes, estimateWorkoutSeconds } from '../workoutDuration.js';

function workout(overrides: Partial<Workout> = {}): Workout {
  return {
    id: 'chest-day',
    name: 'Chest Day',
    isBuiltIn: true,
    items: [
      { exerciseId: 'push-up', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('estimateWorkoutSeconds', () => {
  it('3 set × 12 rep tempo 2-0-2 rest 60 = 324 detik', () => {
    expect(estimateWorkoutSeconds(workout())).toBe(324);
  });

  it('workout kosong = 0 detik', () => {
    expect(estimateWorkoutSeconds(workout({ items: [] }))).toBe(0);
  });
});

describe('estimateWorkoutMinutes', () => {
  it('324 detik dibulatkan ke 5 menit', () => {
    expect(estimateWorkoutMinutes(workout())).toBe(5);
  });

  it('workout kosong minimal 1 menit', () => {
    expect(estimateWorkoutMinutes(workout({ items: [] }))).toBe(1);
  });
});
