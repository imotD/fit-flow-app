import { describe, expect, it } from 'vitest';

import type { Exercise, Workout } from '../../models/workout.js';
import {
  toEditorExercise,
  toEditorExercises,
  toExerciseOptions,
  toWorkoutDetail,
  toWorkoutItem,
} from '../workoutMappers.js';

const PUSH_UP: Exercise = {
  id: 'push-up',
  name: 'Push-Up',
  equipment: 'bodyweight',
  muscleGroup: 'chest',
  targetMuscles: [],
  isUnilateral: false,
  instructions: [],
  images: null,
  isBuiltIn: true,
};

function workout(): Workout {
  return {
    id: 'chest-day',
    name: 'Chest Day',
    isBuiltIn: true,
    items: [
      { exerciseId: 'push-up', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null },
      { exerciseId: 'dumbbell-fly', sets: 2, reps: 10, tempo: [3, 1, 2], restSeconds: 90, defaultWeightKg: 12.5 },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('toWorkoutDetail', () => {
  it('merangkai detail dari item + nama gerakan', () => {
    const detail = toWorkoutDetail(workout(), [PUSH_UP]);
    expect(detail.isCustom).toBe(false);
    expect(detail.badge).toBe('WORKOUT BAWAAN');
    expect(detail.setCount).toBe(5);
    expect(detail.exercises[0]).toMatchObject({ index: '01', name: 'Push-Up', tempoLabel: '2-0-2' });
    expect(detail.exercises[0]?.setRepLabel).toContain('Berat badan');
    expect(detail.exercises[1]?.name).toBe('dumbbell-fly');
    expect(detail.exercises[1]?.setRepLabel).toContain('12,5 kg');
  });

  it('custom menandai badge WORKOUT KAMU', () => {
    const detail = toWorkoutDetail({ ...workout(), isBuiltIn: false }, []);
    expect(detail.isCustom).toBe(true);
    expect(detail.badge).toBe('WORKOUT KAMU');
  });
});

describe('toEditorExercise / toEditorExercises', () => {
  it('memetakan tuple tempo ke label dan rest ke opsi', () => {
    const editor = toEditorExercise(workout().items[1]!, [PUSH_UP]);
    expect(editor.id).toBe('dumbbell-fly');
    expect(editor.tempo).toBe('3-1-2');
    expect(editor.restSec).toBe(90);
    expect(editor.weightKg).toBe(12.5);
  });

  it('toEditorExercises mempertahankan urutan', () => {
    const list = toEditorExercises(workout(), [PUSH_UP]);
    expect(list).toHaveLength(2);
    expect(list[0]?.name).toBe('Push-Up');
  });
});

describe('toWorkoutItem', () => {
  it('label tempo kembali ke tuple', () => {
    const item = toWorkoutItem({
      id: 'push-up',
      name: 'Push-Up',
      sets: 3,
      reps: 12,
      weightKg: null,
      tempo: '2-0-4',
      restSec: 60,
    });
    expect(item).toEqual({
      exerciseId: 'push-up',
      sets: 3,
      reps: 12,
      tempo: [2, 0, 4],
      restSeconds: 60,
      defaultWeightKg: null,
    });
  });
});

describe('toExerciseOptions', () => {
  it('mengurangi ke id + nama', () => {
    expect(toExerciseOptions([PUSH_UP])).toEqual([{ id: 'push-up', name: 'Push-Up' }]);
  });
});
