// Fit Flow — Mapper murni progres beban, PR, & agregat data Progres (PBI-3.3).

import type {
  LoadMonthPoint,
  PersonalRecordCard,
  ProgressMockData,
} from '../data/mockProgress.js';
import { computePersonalRecords } from '../engine/progressCalc.js';
import type { PersonalRecord, UserGoals, WorkoutSession } from '../models/progress.js';
import type { Exercise } from '../models/workout.js';

import { toStreak } from './progressCalendarMappers.js';
import { toWeightTrend } from './progressWeightMapper.js';

export interface LoadOption {
  id: string;
  name: string;
}

export interface ProgressDerived {
  data: ProgressMockData;
  loadExerciseIds: string[];
}

function formatKg(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} kg`;
}

function exerciseName(exercise: Exercise | undefined, id: string): string {
  return exercise?.name ?? id;
}

/** Gerakan berbeban (dumbbell) yang muncul di sesi, urut nama. */
export function buildLoadOptions(
  sessions: ReadonlyArray<WorkoutSession>,
  exercises: ReadonlyArray<Exercise>,
): LoadOption[] {
  const byId = new Map<string, Exercise>();
  for (const exercise of exercises) byId.set(exercise.id, exercise);
  const ids = new Set<string>();
  for (const session of sessions) {
    for (const set of session.sets) {
      if (typeof set.weightKg === 'number') ids.add(set.exerciseId);
    }
  }
  return [...ids]
    .map((id) => ({ id, name: exerciseName(byId.get(id), id) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function parseDay(iso: string): { key: string; label: string } | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const key = iso.slice(0, 10);
  return { key, label: `${date.getUTCDate()}/${date.getUTCMonth() + 1}` };
}

/** Beban maksimum per sesi untuk satu gerakan, urut waktu. */
export function buildLoadPoints(
  sessions: ReadonlyArray<WorkoutSession>,
  exerciseId: string,
): LoadMonthPoint[] {
  const byDay = new Map<string, LoadMonthPoint>();
  for (const session of sessions) {
    const day = parseDay(session.finishedAt);
    if (day === null) continue;
    for (const set of session.sets) {
      if (set.exerciseId !== exerciseId || typeof set.weightKg !== 'number') continue;
      const current = byDay.get(day.key);
      if (current === undefined || set.weightKg > current.kg) {
        byDay.set(day.key, { label: day.label, kg: set.weightKg });
      }
    }
  }
  return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, point]) => point);
}

export function toRecordCards(
  records: Record<string, PersonalRecord>,
  exercises: ReadonlyArray<Exercise>,
): PersonalRecordCard[] {
  const byId = new Map<string, Exercise>();
  for (const exercise of exercises) byId.set(exercise.id, exercise);
  return Object.values(records).map((record) => {
    const weighted = record.equipment === 'dumbbell' && record.maxWeightKg !== null;
    return {
      exerciseId: record.exerciseId,
      name: exerciseName(byId.get(record.exerciseId), record.exerciseId),
      equipmentLabel: record.equipment === 'dumbbell' ? 'DUMBBELL' : 'BW',
      valueLabel: weighted && record.maxWeightKg !== null
        ? `${formatKg(record.maxWeightKg)} × ${record.repsAtMax} rep`
        : `${record.repsAtMax} rep`,
    };
  });
}

export interface ProgressInput {
  sessions: ReadonlyArray<WorkoutSession>;
  goals: UserGoals | null;
  exercises: ReadonlyArray<Exercise>;
  now: Date;
  selectedExerciseId: string | null;
}

export function buildProgressData(input: ProgressInput): ProgressDerived {
  const options = buildLoadOptions(input.sessions, input.exercises);
  const ids = options.map((option) => option.id);
  const selectedId = input.selectedExerciseId !== null && ids.includes(input.selectedExerciseId)
    ? input.selectedExerciseId
    : ids[0] ?? '';
  const records = computePersonalRecords(input.sessions, input.exercises);
  const weight = toWeightTrend(input.goals);
  return {
    loadExerciseIds: ids,
    data: {
      streak: toStreak(input.sessions, input.now),
      weeklyWeightKg: weight.points,
      weeklyAvgLabel: weight.weeklyAvgLabel,
      diffLabel: weight.diffLabel,
      loadExercises: options.map((option) => option.name),
      loadMonths: selectedId === '' ? [] : buildLoadPoints(input.sessions, selectedId),
      records: toRecordCards(records, input.exercises),
    },
  };
}
