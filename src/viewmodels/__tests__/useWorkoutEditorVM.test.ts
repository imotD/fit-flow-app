// Fit Flow — Test hook WorkoutEditor dengan adapter injected (PBI-2.3). Fake adapter.
// Adapter wajib identitas stabil (di-hoist) agar effect tidak loop tak berujung.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it } from 'vitest';

import { err, ok, type Result } from '../../models/result.js';
import type { Exercise, Workout } from '../../models/workout.js';

import type { WorkoutEditorAdapter } from '../editorLoaders.js';
import type { EditorTarget } from '../selectionStore.js';
import { useWorkoutEditorVM } from '../useWorkoutEditorVM.js';

function workout(id: string, name: string): Workout {
  return {
    id,
    name,
    isBuiltIn: true,
    items: [{ exerciseId: 'bench-press', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: 10 }],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

const exerciseList: Exercise[] = [
  {
    id: 'ex-1',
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

function makeAdapter(overrides: Partial<WorkoutEditorAdapter> = {}): WorkoutEditorAdapter {
  return {
    getWorkout: async (): Promise<Result<Workout>> => ok(workout('chest-day', 'Chest Day')),
    listExercises: async (): Promise<Result<Exercise[]>> => ok(exerciseList),
    duplicateWorkout: async (): Promise<Result<Workout>> => ok(workout('copy-1', 'Salinan')),
    saveCustom: async (): Promise<Result<Workout>> => ok(workout('w-new', 'Saved')),
    saveCustomExercise: async (ex: Exercise): Promise<Result<Exercise>> => ok(ex),
    ...overrides,
  };
}

const CREATE: EditorTarget = { mode: 'create', workoutId: null };
const EDIT: EditorTarget = { mode: 'edit', workoutId: 'chest-day' };
const OK_ADAPTER = makeAdapter();
const LOAD_ERROR_ADAPTER = makeAdapter({ listExercises: async () => err({ code: 'json_parse_error', message: 'rusak' }) });
const SAVE_ERROR_ADAPTER = makeAdapter({ saveCustom: async () => err({ code: 'validation_error', message: 'kosong' }) });

describe('useWorkoutEditorVM', () => {
  it('create: memuat opsi gerakan tanpa draft nama', async () => {
    const { result } = renderHook(() => useWorkoutEditorVM(CREATE, OK_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.exerciseOptions).toEqual([{ id: 'ex-1', name: 'Bench Press' }]);
    expect(result.current.errorMessage).toBeNull();
  });

  it('edit: memuat draft dari workout sumber', async () => {
    const { result } = renderHook(() => useWorkoutEditorVM(EDIT, OK_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.name).toBe('Chest Day');
  });

  it('load error: errorMessage terisi', async () => {
    const { result } = renderHook(() => useWorkoutEditorVM(EDIT, LOAD_ERROR_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.errorMessage).toBe('rusak');
  });

  it('save sukses -> id workout', async () => {
    const { result } = renderHook(() => useWorkoutEditorVM(CREATE, OK_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    let id: string | null = null;
    await act(async () => {
      id = await result.current.save({ name: 'Baru', exercises: [] });
    });
    expect(id).toBe('w-new');
  });

  it('save error -> null + errorMessage', async () => {
    const { result } = renderHook(() => useWorkoutEditorVM(CREATE, SAVE_ERROR_ADAPTER));
    await waitFor(() => expect(result.current.loading).toBe(false));
    let id: string | null = 'x';
    await act(async () => {
      id = await result.current.save({ name: '', exercises: [] });
    });
    expect(id).toBeNull();
    expect(result.current.errorMessage).toBe('kosong');
  });

  it('copy: save membuat id baru + copiedFromId tanpa menimpa sumber', async () => {
    const saved: Workout[] = [];
    const copyAdapter = makeAdapter({
      saveCustom: async (w) => {
        saved.push(w);
        return ok(w);
      },
    });
    const COPY: EditorTarget = { mode: 'copy', workoutId: 'chest-day' };
    const { result } = renderHook(() => useWorkoutEditorVM(COPY, copyAdapter));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.name).toBe('Chest Day (Salinan)');
    let id: string | null = null;
    await act(async () => {
      id = await result.current.save({ name: 'Chest Day (Salinan)', exercises: [] });
    });
    expect(id).not.toBe('chest-day');
    expect(String(id).startsWith('w_new_')).toBe(true);
    expect(saved[0]?.copiedFromId).toBe('chest-day');
  });
});
