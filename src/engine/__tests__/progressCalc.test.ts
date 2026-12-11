import { describe, expect, it } from 'vitest';
import type { Exercise, Workout } from '../../models/workout.js';
import type { SetLog, WorkoutSession } from '../../models/progress.js';
import {
  computePersonalRecords,
  computeWeeklyAverageWeights,
  computeWeeklyStreak,
  countCompletedSets,
  countSessionsInWeek,
  resolveSessionStatus,
} from '../progressCalc.js';

function setLog(
  overrides: Partial<SetLog> & Pick<SetLog, 'exerciseId' | 'completedReps' | 'weightKg'>,
): SetLog {
  return { setIndex: 0, targetReps: 10, ...overrides };
}

function session(
  id: string,
  finishedAt: string,
  sets: SetLog[],
  status: WorkoutSession['status'] = 'completed',
): WorkoutSession {
  return { id, workoutId: 'w1', workoutName: 'Push', startedAt: finishedAt, finishedAt, status, sets };
}

function exercise(id: string, equipment: Exercise['equipment']): Exercise {
  return {
    id,
    name: id,
    equipment,
    muscleGroup: 'chest',
    targetMuscles: [],
    isUnilateral: false,
    instructions: [],
    images: null,
    isBuiltIn: true,
  };
}

function workout(setCounts: number[]): Workout {
  return {
    id: 'w1',
    name: 'Push',
    isBuiltIn: true,
    updatedAt: '2026-01-01T00:00:00Z',
    items: setCounts.map((sets) => ({
      exerciseId: 'sq',
      sets,
      reps: 10,
      tempo: [2, 0, 2],
      restSeconds: 60,
      defaultWeightKg: null,
    })),
  };
}

describe('countCompletedSets', () => {
  it('menghitung hanya set dengan completedReps >= targetReps', () => {
    const sets = [
      setLog({ exerciseId: 'sq', completedReps: 10, weightKg: 20 }),
      setLog({ exerciseId: 'sq', completedReps: 8, weightKg: 20 }),
      setLog({ exerciseId: 'sq', completedReps: 12, weightKg: 20 }),
    ];
    expect(countCompletedSets(sets)).toBe(2);
  });
});

describe('resolveSessionStatus', () => {
  const sets = [
    setLog({ exerciseId: 'sq', completedReps: 10, weightKg: null }),
    setLog({ exerciseId: 'sq', completedReps: 10, weightKg: null }),
    setLog({ exerciseId: 'sq', completedReps: 10, weightKg: null }),
  ];

  it('completed saat set tuntas memenuhi target workout', () => {
    expect(resolveSessionStatus(session('s1', '2026-01-05T10:00:00Z', sets), workout([3]))).toBe(
      'completed',
    );
  });

  it('partial saat set tuntas kurang dari target', () => {
    expect(resolveSessionStatus(session('s1', '2026-01-05T10:00:00Z', sets), workout([4]))).toBe(
      'partial',
    );
  });

  it('fallback ke status model tanpa workout', () => {
    const partial = session('s1', '2026-01-05T10:00:00Z', sets, 'partial');
    expect(resolveSessionStatus(partial)).toBe('partial');
  });
});

describe('computePersonalRecords', () => {
  it('dumbbell memilih beban tertinggi, tie-break repetisi tertinggi', () => {
    const exercises = [exercise('db-squat', 'dumbbell')];
    const sessions = [
      session('s1', '2026-01-05T10:00:00Z', [
        setLog({ exerciseId: 'db-squat', completedReps: 8, weightKg: 20 }),
      ]),
      session('s2', '2026-01-12T10:00:00Z', [
        setLog({ exerciseId: 'db-squat', completedReps: 10, weightKg: 20 }),
      ]),
      session('s3', '2026-01-19T10:00:00Z', [
        setLog({ exerciseId: 'db-squat', completedReps: 5, weightKg: 18 }),
      ]),
    ];
    const records = computePersonalRecords(sessions, exercises);
    expect(records['db-squat']).toEqual({
      exerciseId: 'db-squat',
      equipment: 'dumbbell',
      maxWeightKg: 20,
      repsAtMax: 10,
      achievedAt: '2026-01-12T10:00:00Z',
    });
  });

  it('bodyweight memilih repetisi tertinggi dalam 1 set', () => {
    const exercises = [exercise('pushup', 'bodyweight')];
    const sessions = [
      session('s1', '2026-01-05T10:00:00Z', [
        setLog({ exerciseId: 'pushup', completedReps: 15, weightKg: null }),
      ]),
      session('s2', '2026-01-12T10:00:00Z', [
        setLog({ exerciseId: 'pushup', completedReps: 22, weightKg: null }),
      ]),
    ];
    const record = computePersonalRecords(sessions, exercises)['pushup'];
    expect(record.maxWeightKg).toBeNull();
    expect(record.repsAtMax).toBe(22);
  });
});

describe('computeWeeklyStreak', () => {
  const week = (date: string) =>
    session(date, `${date}T10:00:00Z`, [setLog({ exerciseId: 'sq', completedReps: 10, weightKg: null })]);

  it('menghitung minggu berturut-turut mundur dari referensi', () => {
    const sessions = [week('2026-01-05'), week('2026-01-12'), week('2026-01-19')];
    expect(computeWeeklyStreak(sessions, new Date('2026-01-19T12:00:00Z'))).toBe(3);
  });

  it('berhenti di celah minggu dan mengabaikan sesi partial', () => {
    const sessions = [
      week('2026-01-05'),
      session('p', '2026-01-12T10:00:00Z', [], 'partial'),
      week('2026-01-19'),
    ];
    expect(computeWeeklyStreak(sessions, new Date('2026-01-19T12:00:00Z'))).toBe(1);
  });

  it('nol bila minggu referensi tanpa sesi selesai', () => {
    const sessions = [week('2026-01-05')];
    expect(computeWeeklyStreak(sessions, new Date('2026-02-02T12:00:00Z'))).toBe(0);
  });
});

describe('countSessionsInWeek', () => {
  const week = (date: string) =>
    session(date, `${date}T10:00:00Z`, [setLog({ exerciseId: 'sq', completedReps: 10, weightKg: null })]);

  it('menghitung 2 sesi completed di minggu referensi, abaikan partial & minggu lain', () => {
    const sessions = [
      week('2026-01-05'),
      week('2026-01-07'),
      session('p', '2026-01-06T10:00:00Z', [], 'partial'),
      week('2026-01-12'),
    ];
    expect(countSessionsInWeek(sessions, new Date('2026-01-08T12:00:00Z'))).toBe(2);
  });
});

describe('computeWeeklyAverageWeights', () => {
  it('mengelompokkan log per minggu, urut naik, dengan rata-rata', () => {
    const result = computeWeeklyAverageWeights([
      { date: '2026-01-07', weightKg: 72 },
      { date: '2026-01-05', weightKg: 70 },
      { date: '2026-01-12', weightKg: 74 },
    ]);
    expect(result).toEqual([
      { weekStart: '2026-01-05', averageKg: 71, sampleCount: 2 },
      { weekStart: '2026-01-12', averageKg: 74, sampleCount: 1 },
    ]);
  });

  it('mengabaikan tanggal tidak valid', () => {
    const result = computeWeeklyAverageWeights([{ date: 'not-a-date', weightKg: 80 }]);
    expect(result).toEqual([]);
  });
});
