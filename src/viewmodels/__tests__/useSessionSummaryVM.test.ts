// Fit Flow — Test useSessionSummaryVM (PBI-3.3) dengan adapter injected.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it, vi } from 'vitest';

import type { ActiveSessionDraft, PersonalRecord, WorkoutSession } from '../../models/progress.js';
import { err, ok } from '../../models/result.js';
import type { Exercise, Workout } from '../../models/workout.js';

import type { SessionSummaryAdapter } from '../useSessionSummaryVM.js';
import { useSessionSummaryVM } from '../useSessionSummaryVM.js';

const exercises: Exercise[] = [
  {
    id: 'bench', name: 'Bench Press', equipment: 'dumbbell', muscleGroup: 'chest',
    targetMuscles: [], isUnilateral: false, instructions: [], images: null, isBuiltIn: true,
  },
  {
    id: 'push-up', name: 'Push-Up', equipment: 'bodyweight', muscleGroup: 'chest',
    targetMuscles: [], isUnilateral: false, instructions: [], images: null, isBuiltIn: true,
  },
];

const workout: Workout = {
  id: 'chest-day', name: 'Chest Day', isBuiltIn: true, updatedAt: '2026-12-11T00:00:00.000Z',
  items: [
    { exerciseId: 'bench', sets: 2, reps: 8, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: 10 },
    { exerciseId: 'push-up', sets: 1, reps: 10, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null },
  ],
};

function session(): WorkoutSession {
  return {
    id: 's1', workoutId: 'chest-day', workoutName: 'Chest Day',
    startedAt: '2026-12-11T00:00:00.000Z', finishedAt: '2026-12-11T00:10:00.000Z',
    status: 'partial',
    sets: [
      { exerciseId: 'bench', setIndex: 0, targetReps: 8, completedReps: 8, weightKg: 10 },
      { exerciseId: 'bench', setIndex: 1, targetReps: 8, completedReps: 8, weightKg: 10 },
      { exerciseId: 'push-up', setIndex: 0, targetReps: 10, completedReps: 6, weightKg: null },
    ],
  };
}

const previousRecord: PersonalRecord = {
  exerciseId: 'bench', equipment: 'dumbbell', maxWeightKg: 8.5, repsAtMax: 8,
  achievedAt: '2026-12-01T00:00:00.000Z',
};

function makeAdapter(overrides: Partial<SessionSummaryAdapter> = {}): SessionSummaryAdapter {
  const draft: ActiveSessionDraft = { session: session(), currentExerciseIndex: 1, currentSetIndex: 0 };
  return {
    loadDraft: vi.fn(async () => ok(draft)),
    getWorkout: vi.fn(async () => ok(workout)),
    listExercises: vi.fn(async () => ok(exercises)),
    loadPersonalRecords: vi.fn(async () => ok({ bench: previousRecord })),
    appendSession: vi.fn(async (value: WorkoutSession) => ok(value)),
    clearDraft: vi.fn(async () => ok(undefined)),
    ...overrides,
  };
}

describe('useSessionSummaryVM', () => {
  it('memuat draft: status partial, set, PR baru, dan beban per gerakan', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useSessionSummaryVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const data = result.current.data;
    expect(data?.status).toBe('partial');
    expect(data?.setsDone).toBe(2);
    expect(data?.setsTotal).toBe(3);
    expect(data?.repsDone).toBe(22);
    expect(data?.durationLabel).toBe('10:00');
    expect(data?.pr?.valueLabel).toBe('10,0 kg × 8 rep');
    expect(data?.exercises[0]).toMatchObject({ id: 'bench', weightKg: 10, label: 'KG' });
    expect(data?.exercises[1]).toMatchObject({ id: 'push-up', weightKg: null, label: 'BW' });
  });

  it('koreksi beban dumbbell di-clamp lalu disimpan batch + clear draft', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useSessionSummaryVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.onWeightChange('bench', 999));
    expect(result.current.data?.exercises[0]?.weightKg).toBe(200);

    act(() => result.current.onWeightChange('bench', 12.5));
    act(() => result.current.onWeightChange('push-up', 30));
    let saved = false;
    await act(async () => { saved = await result.current.onSave(); });

    expect(saved).toBe(true);
    const appended = (adapter.appendSession as ReturnType<typeof vi.fn>).mock.calls[0][0] as WorkoutSession;
    expect(appended.sets.filter((set) => set.exerciseId === 'bench').every((set) => set.weightKg === 12.5)).toBe(true);
    expect(appended.sets.find((set) => set.exerciseId === 'push-up')?.weightKg).toBeNull();
    expect(adapter.clearDraft).toHaveBeenCalled();
  });

  it('clear draft gagal -> return false, error tampil, retry tidak append dobel', async () => {
    const adapter = makeAdapter({
      clearDraft: vi.fn(async () => err<void>({ code: 'native_bridge_error', message: 'gagal clear' })),
    });
    const { result } = renderHook(() => useSessionSummaryVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved = true;
    await act(async () => { saved = await result.current.onSave(); });
    expect(saved).toBe(false);
    expect(result.current.errorMessage).toBe('gagal clear');

    await act(async () => { saved = await result.current.onSave(); });
    expect(saved).toBe(false);
    expect(adapter.appendSession).toHaveBeenCalledTimes(1);
  });

  it('gagal batch write -> return false + pesan error tanpa crash', async () => {
    const adapter = makeAdapter({
      appendSession: vi.fn(async () => err<WorkoutSession>({ code: 'native_bridge_error', message: 'gagal simpan' })),
    });
    const { result } = renderHook(() => useSessionSummaryVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved = true;
    await act(async () => { saved = await result.current.onSave(); });

    expect(saved).toBe(false);
    expect(result.current.errorMessage).toBe('gagal simpan');
    expect(adapter.clearDraft).not.toHaveBeenCalled();
  });
});
