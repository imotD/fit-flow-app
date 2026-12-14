// Fit Flow — Test useActiveWorkoutVM (PBI-2.4). Adapter injected, no native.

import { act, renderHook } from '@lynx-js/react/testing-library';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ok, type Result } from '../../models/result.js';
import type { Exercise, Workout } from '../../models/workout.js';
import type { ActiveWorkoutAdapter } from '../useActiveWorkoutVM.js';
import { useActiveWorkoutVM } from '../useActiveWorkoutVM.js';

function workout(): Workout {
  return {
    id: 'w1', name: 'Chest Day', isBuiltIn: true, updatedAt: '2026-01-01T00:00:00.000Z',
    items: [
      { exerciseId: 'ex1', sets: 2, reps: 2, tempo: [1, 0, 1], restSeconds: 3, defaultWeightKg: 10 },
      { exerciseId: 'ex2', sets: 1, reps: 1, tempo: [1, 0, 1], restSeconds: 3, defaultWeightKg: null },
    ],
  };
}
const exercises: Exercise[] = [
  { id: 'ex1', name: 'Bench Press', equipment: 'dumbbell', muscleGroup: 'chest', targetMuscles: [], isUnilateral: false, instructions: [], images: { start: 'a.webp', end: 'b.webp' }, isBuiltIn: true },
  { id: 'ex2', name: 'Push Up', equipment: 'bodyweight', muscleGroup: 'chest', targetMuscles: [], isUnilateral: false, instructions: [], images: null, isBuiltIn: true },
];

function makeAdapter(overrides: Partial<ActiveWorkoutAdapter> = {}): ActiveWorkoutAdapter {
  return {
    getWorkout: async (): Promise<Result<Workout>> => ok(workout()),
    listExercises: async (): Promise<Result<Exercise[]>> => ok(exercises),
    playAudio: vi.fn(async () => ok(undefined)),
    setAudioPhase: vi.fn(async () => ok(undefined)),
    setKeepScreenOn: vi.fn(async () => ok(undefined)),
    saveDraft: vi.fn(async () => ok(undefined)),
    clearDraft: vi.fn(async () => ok(undefined)),
    now: () => Date.now(),
    ...overrides,
  };
}

async function flush(): Promise<void> {
  await act(async () => { await Promise.resolve(); });
}

describe('useActiveWorkoutVM', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(0); });
  afterEach(() => { vi.useRealTimers(); });

  it('start: acquires wakelock, enters countdown, maps ui', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    expect(result.current.loading).toBe(false);
    expect(adapter.setKeepScreenOn).toHaveBeenCalledWith(true);
    expect(result.current.ui?.exerciseName).toBe('Bench Press');
    expect(result.current.ui?.repsTarget).toBe(2);
  });

  it('finish set logs + autosaves draft + enters rest', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    await act(async () => { vi.advanceTimersByTime(3000); }); // countdown -> ACTIVE_SET
    await act(async () => { result.current.onFinishSet(); });
    expect(result.current.phase).toBe('rest');
    expect(adapter.saveDraft).toHaveBeenCalled();
    const draftArg = (adapter.saveDraft as ReturnType<typeof vi.fn>).mock.calls[0][0] as { session: { sets: unknown[] } };
    expect(draftArg.session.sets.length).toBe(1);
  });

  it('mute toggle sets bridge audio phase idle and updates ui', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    await act(async () => { result.current.onToggleMute(); });
    expect(result.current.ui?.muted).toBe(true);
    expect(adapter.setAudioPhase).toHaveBeenCalledWith('idle');
  });

  it('cleanup clears draft on unmount when session not yet summarized', async () => {
    const adapter = makeAdapter();
    const { unmount } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    unmount();
    expect(adapter.setKeepScreenOn).toHaveBeenCalledWith(false);
    expect(adapter.clearDraft).toHaveBeenCalled();
  });

  it('cleanup keeps draft on unmount when phase is SUMMARY', async () => {
    const adapter = makeAdapter();
    const { result, unmount } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    await act(async () => { await result.current.onFinish(); });
    expect(result.current.ui?.showSummary).toBe(true);
    unmount();
    expect(adapter.setKeepScreenOn).toHaveBeenCalledWith(false);
    expect(adapter.clearDraft).not.toHaveBeenCalled();
  });

  it('skip rest advances to next set', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useActiveWorkoutVM('w1', adapter));
    await flush(); await flush();
    await act(async () => { vi.advanceTimersByTime(3000); }); // -> ACTIVE_SET
    await act(async () => { result.current.onFinishSet(); }); // -> REST
    expect(result.current.phase).toBe('rest');
    await act(async () => { result.current.onSkipRest(); });
    expect(result.current.phase).toBe('active');
    expect(result.current.ui?.setIndex).toBe(2);
  });

  it('resumeDraft restores next uncompleted set and defaultMuted', async () => {
    const adapter = makeAdapter({
      loadDraft: async () => ok({
        currentExerciseIndex: 0,
        currentSetIndex: 0,
        session: {
          id: 'w1_0',
          workoutId: 'w1',
          workoutName: 'Chest Day',
          startedAt: '2026-01-01T00:00:00.000Z',
          finishedAt: '2026-01-01T00:01:00.000Z',
          status: 'partial',
          sets: [{ exerciseId: 'ex1', setIndex: 0, targetReps: 2, completedReps: 2, weightKg: 10 }],
        },
      }),
    });
    const { result } = renderHook(() =>
      useActiveWorkoutVM('w1', adapter, { defaultMuted: true, resumeDraft: true }),
    );
    await flush(); await flush();
    expect(result.current.ui?.muted).toBe(true);
    expect(result.current.ui?.setIndex).toBe(2);
  });
});
