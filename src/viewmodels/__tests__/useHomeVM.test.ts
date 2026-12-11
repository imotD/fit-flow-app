// Fit Flow — Test hook Home dengan adapter injected (PBI-2.3). Fake, tanpa repo asli.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it } from 'vitest';

import { err, ok, type Result } from '../../models/result.js';
import type { ActiveSessionDraft, WorkoutSession } from '../../models/progress.js';
import type { Workout } from '../../models/workout.js';

import type { HomeVMAdapter } from '../useHomeVM.js';
import { useHomeVM } from '../useHomeVM.js';

function workout(id: string, isBuiltIn: boolean): Workout {
  return {
    id,
    name: id,
    isBuiltIn,
    items: [{ exerciseId: 'push-up', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null }],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function draft(): ActiveSessionDraft {
  return {
    session: {
      id: 's1',
      workoutId: 'chest-day',
      workoutName: 'Chest Day',
      startedAt: '2026-12-11T00:00:00.000Z',
      finishedAt: '2026-12-11T00:10:00.000Z',
      status: 'partial',
      sets: [{ exerciseId: 'push-up', setIndex: 0, targetReps: 12, completedReps: 12, weightKg: null }],
    },
    currentExerciseIndex: 0,
    currentSetIndex: 1,
  };
}

function adapter(
  list: () => Promise<Result<Workout[]>>,
  draftRes: () => Promise<Result<ActiveSessionDraft | null>> = async () => ok(null),
  historyRes: (month: string) => Promise<Result<WorkoutSession[]>> = async () => ok([]),
): HomeVMAdapter {
  return {
    listWorkouts: list,
    loadDraft: draftRes,
    clearDraft: async () => ok(undefined),
    loadMonthHistory: historyRes,
    now: () => new Date('2026-12-11T00:00:00.000Z'),
  };
}

describe('useHomeVM', () => {
  it('sukses: memisah kartu bawaan & custom', async () => {
    const injected = adapter(async () => ok([workout('chest-day', true), workout('custom-1', false)]));
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.builtInWorkouts).toHaveLength(1);
    expect(result.current.customWorkouts).toHaveLength(1);
    expect(result.current.errorMessage).toBeNull();
    expect(result.current.weeklyDone).toBe(0);
  });

  it('weeklyDone menghitung 1 sesi completed di minggu now', async () => {
    const completed: WorkoutSession = {
      id: 's1',
      workoutId: 'chest-day',
      workoutName: 'Chest Day',
      startedAt: '2026-12-10T00:00:00.000Z',
      finishedAt: '2026-12-10T00:20:00.000Z',
      status: 'completed',
      sets: [],
    };
    const injected = adapter(
      async () => ok([workout('chest-day', true)]),
      async () => ok(null),
      async () => ok([completed]),
    );
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.weeklyDone).toBe(1);
  });

  it('error: daftar kosong + pesan dari Result', async () => {
    const injected = adapter(async () => err({ code: 'json_parse_error', message: 'rusak' }));
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.builtInWorkouts).toHaveLength(0);
    expect(result.current.errorMessage).toBe('rusak');
  });

  it('draft tertunda: ringkasan set + discard membersihkan banner', async () => {
    const injected = adapter(
      async () => ok([workout('chest-day', true)]),
      async () => ok(draft()),
    );
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.draft).toEqual({
      workoutId: 'chest-day',
      workoutName: 'Chest Day',
      setsDone: 1,
      setsTotal: 3,
    });

    act(() => result.current.discardDraft());
    await waitFor(() => expect(result.current.draft).toBeNull());
  });
});
