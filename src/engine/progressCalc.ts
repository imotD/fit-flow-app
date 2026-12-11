// Fit Flow — Pure engine kalkulasi progres & PR (SPEC §7, PBI-3.1).
// Murni tanpa IO/side-effect; waktu referensi di-inject agar deterministik.

import type { Exercise, Equipment, Workout } from '../models/workout.js';
import type {
  PersonalRecord,
  SetLog,
  UserGoals,
  WorkoutSession,
} from '../models/progress.js';

export type SessionStatus = WorkoutSession['status'];
type WeightLog = UserGoals['weightLogs'][number];

/** Rata-rata berat badan teragregasi per minggu (Senin–Minggu, UTC). */
export interface WeeklyAverageWeight {
  weekStart: string;
  averageKg: number;
  sampleCount: number;
}

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;

/** Jumlah set yang tuntas (completedReps >= targetReps). */
export function countCompletedSets(sets: ReadonlyArray<SetLog>): number {
  return sets.filter((set) => set.completedReps >= set.targetReps).length;
}

/** Status dari set tuntas vs target workout; fallback ke status model tanpa workout. */
export function resolveSessionStatus(
  session: WorkoutSession,
  workout?: Workout | null,
): SessionStatus {
  if (!workout || workout.items.length === 0) return session.status;
  const targetSets = workout.items.reduce((total, item) => total + item.sets, 0);
  return countCompletedSets(session.sets) >= targetSets ? 'completed' : 'partial';
}

/** PR tertinggi per exerciseId berdasarkan sesi + katalog alat. */
export function computePersonalRecords(
  sessions: ReadonlyArray<WorkoutSession>,
  exercises: ReadonlyArray<Exercise>,
): Record<string, PersonalRecord> {
  const equipmentById = new Map<string, Equipment>();
  for (const exercise of exercises) equipmentById.set(exercise.id, exercise.equipment);
  const records: Record<string, PersonalRecord> = {};
  for (const session of sessions) {
    for (const set of session.sets) {
      const equipment = equipmentById.get(set.exerciseId);
      if (!equipment) continue;
      const candidate = toCandidate(set, equipment, session.finishedAt);
      const current = records[set.exerciseId];
      if (!current || isBetterRecord(candidate, current)) {
        records[set.exerciseId] = candidate;
      }
    }
  }
  return records;
}

function toCandidate(set: SetLog, equipment: Equipment, achievedAt: string): PersonalRecord {
  return {
    exerciseId: set.exerciseId,
    equipment,
    maxWeightKg: equipment === 'dumbbell' ? set.weightKg : null,
    repsAtMax: set.completedReps,
    achievedAt,
  };
}

function isBetterRecord(candidate: PersonalRecord, current: PersonalRecord): boolean {
  if (candidate.equipment === 'dumbbell') {
    const candidateWeight = candidate.maxWeightKg ?? -1;
    const currentWeight = current.maxWeightKg ?? -1;
    if (candidateWeight !== currentWeight) return candidateWeight > currentWeight;
  }
  return candidate.repsAtMax > current.repsAtMax;
}

/** Kunci awal minggu (Senin, UTC) dalam ms; null bila tanggal tidak valid. */
function weekStartMs(isoDate: string): number | null {
  const time = Date.parse(isoDate);
  if (Number.isNaN(time)) return null;
  const day = new Date(time).getUTCDay();
  const daysSinceMonday = (day + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  const midnightUtc = time - (time % MS_PER_DAY);
  return midnightUtc - daysSinceMonday * MS_PER_DAY;
}

/** Minggu berturut-turut (mundur dari minggu referensi) dengan sesi 'completed'. */
export function computeWeeklyStreak(
  sessions: ReadonlyArray<WorkoutSession>,
  reference: Date,
): number {
  const completedWeeks = new Set<number>();
  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    const key = weekStartMs(session.finishedAt);
    if (key !== null) completedWeeks.add(key);
  }
  let cursor = weekStartMs(reference.toISOString());
  let streak = 0;
  while (cursor !== null && completedWeeks.has(cursor)) {
    streak += 1;
    cursor -= DAYS_PER_WEEK * MS_PER_DAY;
  }
  return streak;
}

/** Jumlah sesi 'completed' pada minggu yang sama dengan referensi (Senin–Minggu, UTC). */
export function countSessionsInWeek(
  sessions: ReadonlyArray<WorkoutSession>,
  reference: Date,
): number {
  const referenceWeek = weekStartMs(reference.toISOString());
  if (referenceWeek === null) return 0;
  return sessions.filter(
    (session) =>
      session.status === 'completed' && weekStartMs(session.finishedAt) === referenceWeek,
  ).length;
}

/** Rata-rata berat badan per minggu, urut naik berdasarkan awal minggu. */
export function computeWeeklyAverageWeights(
  logs: ReadonlyArray<WeightLog>,
): WeeklyAverageWeight[] {
  const grouped = new Map<number, { sum: number; count: number }>();
  for (const log of logs) {
    const key = weekStartMs(log.date);
    if (key === null) continue;
    const bucket = grouped.get(key) ?? { sum: 0, count: 0 };
    bucket.sum += log.weightKg;
    bucket.count += 1;
    grouped.set(key, bucket);
  }
  return [...grouped.entries()]
    .sort(([a], [b]) => a - b)
    .map(([key, { sum, count }]) => ({
      weekStart: new Date(key).toISOString().slice(0, 10),
      averageKg: roundTo(sum / count, 2),
      sampleCount: count,
    }));
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
