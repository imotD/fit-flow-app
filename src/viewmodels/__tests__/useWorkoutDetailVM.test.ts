// Fit Flow — Test hook WorkoutDetail dengan adapter injected (PBI-2.3). Fake adapter.
// Adapter wajib identitas stabil (di-hoist) agar effect tidak loop tak berujung.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it } from 'vitest';

import { err, ok, type Result } from '../../models/result.js';
import type { Exercise, Workout } from '../../models/workout.js';

import type { WorkoutDetailAdapter } from '../useWorkoutDetailVM.js';
import { useWorkoutDetailVM } from '../useWorkoutDetailVM.js';

function workout(id: string): Workout {
  return {
    id,
    name: 'Chest Day',
    isBuiltIn: true,
    items: [{ exerciseId: 'bench-press', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: 10 }],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

const exerciseList: Exercise[] = [
  {
    id: 'bench-press',
    name: 'Bench Press',
    equipment: 'dumbbell',
    muscleGroup: 'chest',
    targetMuscles: [],
    isUnilateral: false,
    instructions: [],
    images: null,
    isBuiltIn: true,
  },
];

function makeAdapter(overrides: Partial<WorkoutDetailAdapter> = {}): WorkoutDetailAdapter {
  return {
    getWorkout: async (): Promise<Result<Workout>> => ok(workout('chest-day')),
    listExercises: async (): Promise<Result<Exercise[]>> => ok(exerciseList),
    duplicateWorkout: async (): Promise<Result<Workout>> => ok(workout('copy-1')),
    deleteCustom: async (): Promise<Result<void>> => ok(undefined),
    ...overrides,
  };
}

const OK_ADAPTER = makeAdapter();
const LOAD_ERROR_ADAPTER = makeAdapter({ getWorkout: async () => err({ code: 'not_found', message: 'hilang' }) });
const DUP_ERROR_ADAPTER = makeAdapter({ duplicateWorkout: async () => err({ code: 'unknown_error', message: 'gagal' }) });

describe('useWorkoutDetailVM', () => {
  it('sukses: memuat detail workout', async () => {
    const { result } = renderHook(() => useWorkoutDetailVM('chest-day', OK_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data?.name).toBe('Chest Day');
    expect(result.current.errorMessage).toBeNull();
  });

  it('error getWorkout: data null + pesan', async () => {
    const { result } = renderHook(() => useWorkoutDetailVM('x', LOAD_ERROR_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeNull();
    expect(result.current.errorMessage).toBe('hilang');
  });

  it('duplicate sukses -> id salinan', async () => {
    const { result } = renderHook(() => useWorkoutDetailVM('chest-day', OK_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    let id: string | null = null;
    await act(async () => {
      id = await result.current.duplicate();
    });
    expect(id).toBe('copy-1');
  });

  it('duplicate error -> null', async () => {
    const { result } = renderHook(() => useWorkoutDetailVM('chest-day', DUP_ERROR_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    let id: string | null = 'x';
    await act(async () => {
      id = await result.current.duplicate();
    });
    expect(id).toBeNull();
  });
});
