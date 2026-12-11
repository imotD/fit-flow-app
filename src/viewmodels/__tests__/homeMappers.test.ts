import { describe, expect, it } from 'vitest';

import type { Workout } from '../../models/workout.js';
import { formatTodayLabel, splitWorkoutCards, toWorkoutCard } from '../homeMappers.js';

function workout(overrides: Partial<Workout> = {}): Workout {
  return {
    id: 'chest-day',
    name: 'Chest Day',
    isBuiltIn: true,
    items: [
      { exerciseId: 'push-up', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null },
      { exerciseId: 'dumbbell-fly', sets: 2, reps: 10, tempo: [2, 1, 2], restSeconds: 60, defaultWeightKg: 8 },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('toWorkoutCard', () => {
  it('agregasi set & gerakan, label bawaan', () => {
    const card = toWorkoutCard(workout());
    expect(card.id).toBe('chest-day');
    expect(card.movementCount).toBe(2);
    expect(card.setCount).toBe(5);
    expect(card.categoryLabel).toBe('DADA');
    expect(card.icon).toBe('🏋');
    expect(card.tint).toBe('brand');
  });

  it('workout custom memakai label & ikon custom', () => {
    const card = toWorkoutCard(workout({ id: 'c1', name: 'Push Favorit', isBuiltIn: false }));
    expect(card.categoryLabel).toBe('WORKOUT KAMU');
    expect(card.icon).toBe('⭐');
    expect(card.name).toBe('Push Favorit');
  });
});

describe('splitWorkoutCards', () => {
  it('memisah bawaan dan custom', () => {
    const { builtIn, custom } = splitWorkoutCards([
      workout(),
      workout({ id: 'c1', name: 'Custom', isBuiltIn: false }),
    ]);
    expect(builtIn).toHaveLength(1);
    expect(custom).toHaveLength(1);
    expect(custom[0]?.name).toBe('Custom');
  });
});

describe('formatTodayLabel', () => {
  it('memformat tanggal Indonesia', () => {
    const label = formatTodayLabel(new Date(2026, 11, 11));
    expect(label).toBe('Jumat, 11 Des 2026');
  });
});
