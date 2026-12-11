// Fit Flow — Test useProgressVM dengan adapter injected (PBI-3.3). Tanpa repo asli.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it, vi } from 'vitest';

import type { UserGoals, WorkoutSession } from '../../models/progress.js';
import { err, ok } from '../../models/result.js';
import type { Exercise } from '../../models/workout.js';

import type { ProgressVMAdapter } from '../useProgressVM.js';
import { useProgressVM } from '../useProgressVM.js';

const NOW = new Date('2026-12-11T10:00:00.000Z');

const EXERCISES: Exercise[] = [
  {
    id: 'bench', name: 'Bench Press', equipment: 'dumbbell', muscleGroup: 'chest',
    targetMuscles: [], isUnilateral: false, instructions: [], images: null, isBuiltIn: true,
  },
  {
    id: 'row', name: 'One-Arm Row', equipment: 'dumbbell', muscleGroup: 'back',
    targetMuscles: [], isUnilateral: true, instructions: [], images: null, isBuiltIn: true,
  },
];

const GOALS: UserGoals = {
  weeklySessionTarget: 3,
  startWeightKg: 82,
  targetWeightKg: 74,
  weightLogs: [
    { date: '2026-11-24', weightKg: 81 },
    { date: '2026-12-01', weightKg: 80 },
    { date: '2026-12-02', weightKg: 79 },
  ],
  defaultMuted: false,
  audioLanguage: 'en',
  themeMode: 'system',
};

function session(id: string, exerciseId: string, weightKg: number, finishedAt: string): WorkoutSession {
  return {
    id,
    workoutId: 'w',
    workoutName: 'W',
    startedAt: finishedAt,
    finishedAt,
    status: 'completed',
    sets: [{ exerciseId, setIndex: 1, targetReps: 8, completedReps: 8, weightKg }],
  };
}

const SESSIONS: WorkoutSession[] = [
  session('s1', 'bench', 8, '2026-12-03T09:00:00.000Z'),
  session('s3', 'row', 10, '2026-12-05T09:00:00.000Z'),
  session('s2', 'bench', 8.5, '2026-12-10T09:00:00.000Z'),
];

function makeAdapter(overrides: Partial<ProgressVMAdapter> = {}): ProgressVMAdapter {
  return {
    loadMonthHistory: vi.fn(async () => ok(SESSIONS)),
    loadUserGoals: vi.fn(async () => ok(GOALS)),
    listExercises: vi.fn(async () => ok(EXERCISES)),
    now: () => NOW,
    ...overrides,
  };
}

describe('useProgressVM', () => {
  it('memuat bulan aktif: kalender, streak, berat, beban, PR', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useProgressVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(adapter.loadMonthHistory).toHaveBeenCalledWith('2026-12');
    expect(result.current.months).toHaveLength(12);
    expect(result.current.months[11]?.label).toBe('Desember 2026');
    expect(result.current.data.streak.currentWeeks).toBe(2);
    expect(result.current.data.weeklyAvgLabel).toBe('79,5 kg');
    expect(result.current.data.diffLabel).toBe('−2,5 kg sejak mulai');
    expect(result.current.data.loadExercises).toEqual(['Bench Press', 'One-Arm Row']);
    expect(result.current.data.loadMonths).toEqual([
      { label: '3/12', kg: 8 },
      { label: '10/12', kg: 8.5 },
    ]);
    expect(result.current.data.records[0]?.valueLabel).toBe('8,5 kg × 8 rep');
  });

  it('navigasi bulan memuat riwayat bulan sebelumnya secara lazy', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useProgressVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.onPrevMonth());
    await waitFor(() => expect(adapter.loadMonthHistory).toHaveBeenCalledWith('2026-11'));
    expect(result.current.monthIndex).toBe(10);
  });

  it('memilih gerakan mengganti dataset grafik beban', async () => {
    const { result } = renderHook(() => useProgressVM(makeAdapter()));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.onSelectExercise(1));
    await waitFor(() => expect(result.current.selectedExercise).toBe(1));
    expect(result.current.data.loadMonths).toEqual([{ label: '5/12', kg: 10 }]);
  });

  it('error riwayat: pesan tampil, kalender tetap 12 bulan', async () => {
    const adapter = makeAdapter({
      loadMonthHistory: vi.fn(async () =>
        err<WorkoutSession[]>({ code: 'json_parse_error', message: 'rusak' }),
      ),
    });
    const { result } = renderHook(() => useProgressVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.errorMessage).toBe('rusak');
    expect(result.current.months).toHaveLength(12);
    expect(result.current.data.records).toHaveLength(0);
  });
});
