// Fit Flow — Test loader murni WorkoutEditor (PBI-2.3). Fake adapter, tanpa repo asli.

import { describe, expect, it } from 'vitest';

import { EMPTY_EDITOR_WORKOUT } from '../../data/editorConfig.js';
import { err, ok, type Result } from '../../models/result.js';
import type { Exercise, Workout } from '../../models/workout.js';

import { loadEditorTarget, type WorkoutEditorAdapter } from '../editorLoaders.js';

function exercise(id: string, name = id): Exercise {
  return {
    id,
    name,
    equipment: 'bodyweight',
    muscleGroup: 'chest',
    targetMuscles: [],
    isUnilateral: false,
    instructions: [],
    images: null,
    isBuiltIn: id.startsWith('ex-'),
  };
}

function workout(id: string, name: string): Workout {
  return {
    id,
    name,
    isBuiltIn: true,
    items: [
      { exerciseId: 'bench-press', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: 10 },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function adapter(overrides: Partial<WorkoutEditorAdapter> = {}): WorkoutEditorAdapter {
  return {
    getWorkout: async (): Promise<Result<Workout>> => ok(workout('chest-day', 'Chest Day')),
    listExercises: async (): Promise<Result<Exercise[]>> => ok([exercise('ex-1', 'Bench Press')]),
    duplicateWorkout: async (): Promise<Result<Workout>> => ok(workout('copy-1', 'Chest Day (Salinan)')),
    saveCustom: async (): Promise<Result<Workout>> => ok(workout('w-1', 'Saved')),
    saveCustomExercise: async (ex: Exercise): Promise<Result<Exercise>> => ok(ex),
    ...overrides,
  };
}

describe('loadEditorTarget', () => {
  it('create: draft kosong + opsi dari listExercises', async () => {
    const out = await loadEditorTarget({ mode: 'create', workoutId: null }, adapter());
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.value.draft).toEqual(EMPTY_EDITOR_WORKOUT);
    expect(out.value.options).toEqual([{ id: 'ex-1', name: 'Bench Press' }]);
  });

  it('edit: memuat workout sumber + exercises editor', async () => {
    const out = await loadEditorTarget({ mode: 'edit', workoutId: 'chest-day' }, adapter());
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.value.draft.name).toBe('Chest Day');
    expect(out.value.draft.exercises[0]?.id).toBe('bench-press');
  });

  it('copy: memuat workout sumber dengan sufiks (Salinan) tanpa menulis storage', async () => {
    const out = await loadEditorTarget({ mode: 'copy', workoutId: 'chest-day' }, adapter());
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.value.draft.name).toBe('Chest Day (Salinan)');
  });

  it('error listExercises -> outcome gagal', async () => {
    const out = await loadEditorTarget(
      { mode: 'edit', workoutId: 'chest-day' },
      adapter({ listExercises: async () => err({ code: 'json_parse_error', message: 'rusak' }) }),
    );
    expect(out).toEqual({ ok: false, error: 'rusak' });
  });

  it('error getWorkout -> outcome gagal', async () => {
    const out = await loadEditorTarget(
      { mode: 'edit', workoutId: 'chest-day' },
      adapter({ getWorkout: async () => err({ code: 'not_found', message: 'hilang' }) }),
    );
    expect(out).toEqual({ ok: false, error: 'hilang' });
  });
});
