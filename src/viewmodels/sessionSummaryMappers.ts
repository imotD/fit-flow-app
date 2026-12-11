// Fit Flow — Mapper murni ringkasan sesi (PBI-3.3): status, beban, PR.
// Tanpa React/native; koreksi beban di-clamp sebelum diterapkan.

import type { MockSummary, SummaryExercise, SummaryPr } from '../data/mockFullscreen.js';
import {
  computePersonalRecords,
  countCompletedSets,
  resolveSessionStatus,
} from '../engine/progressCalc.js';
import type { PersonalRecord, WorkoutSession } from '../models/progress.js';
import type { Equipment, Exercise, Workout } from '../models/workout.js';
import { isBetterRecord } from '../repositories/historyHelpers.js';

export type SummaryCorrections = Record<string, number>;

export interface SummarySource {
  session: WorkoutSession;
  workout: Workout | null;
  exercises: ReadonlyArray<Exercise>;
  records: Record<string, PersonalRecord>;
}

export const WEIGHT_MIN_KG = 0;
export const WEIGHT_MAX_KG = 200;
const SUMMARY_NAME = 'Tommy';

/** Bulatkan 1 desimal lalu clamp ke batas beban yang wajar. */
export function clampWeight(kg: number): number {
  if (!Number.isFinite(kg)) return WEIGHT_MIN_KG;
  const rounded = Math.round(kg * 10) / 10;
  return Math.min(WEIGHT_MAX_KG, Math.max(WEIGHT_MIN_KG, rounded));
}

function formatWeight(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

function formatDuration(startedAt: string, finishedAt: string): string {
  const start = Date.parse(startedAt);
  const end = Date.parse(finishedAt);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '—';
  const totalSec = Math.round((end - start) / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function equipmentById(exercises: ReadonlyArray<Exercise>): Map<string, Equipment> {
  return new Map(exercises.map((exercise) => [exercise.id, exercise.equipment]));
}

function nameById(exercises: ReadonlyArray<Exercise>): Map<string, string> {
  return new Map(exercises.map((exercise) => [exercise.id, exercise.name]));
}

function plannedSets(workout: Workout | null, session: WorkoutSession): number {
  if (workout === null) return session.sets.length;
  return workout.items.reduce((total, item) => total + item.sets, 0);
}

/** Daftar gerakan unik + beban terakhir/koreksi (bodyweight = BW). */
export function toSummaryExercises(
  session: WorkoutSession,
  exercises: ReadonlyArray<Exercise>,
): SummaryExercise[] {
  const names = nameById(exercises);
  const equipment = equipmentById(exercises);
  const order: string[] = [];
  const weights = new Map<string, number>();
  for (const set of session.sets) {
    if (!order.includes(set.exerciseId)) order.push(set.exerciseId);
    if (set.weightKg !== null) weights.set(set.exerciseId, set.weightKg);
  }
  return order.map((id): SummaryExercise => {
    const isDumbbell = equipment.get(id) === 'dumbbell';
    return {
      id,
      name: names.get(id) ?? id,
      weightKg: isDumbbell ? weights.get(id) ?? null : null,
      label: isDumbbell ? 'KG' : 'BW',
    };
  });
}

/** Terapkan koreksi beban ke set dumbbell; bodyweight dibiarkan null. */
export function applyCorrections(
  session: WorkoutSession,
  exercises: ReadonlyArray<Exercise>,
  corrections: SummaryCorrections,
): WorkoutSession {
  const equipment = equipmentById(exercises);
  const sets = session.sets.map((set) => {
    const correction = corrections[set.exerciseId];
    if (correction === undefined) return set;
    if (equipment.get(set.exerciseId) === 'bodyweight') return set;
    return { ...set, weightKg: clampWeight(correction) };
  });
  return { ...session, sets };
}

function recordValueLabel(record: PersonalRecord): string {
  if (record.equipment === 'dumbbell' && record.maxWeightKg !== null) {
    return `${formatWeight(record.maxWeightKg)} kg × ${record.repsAtMax} rep`;
  }
  return `${record.repsAtMax} rep`;
}

/** PR baru hanya bila kandidat sesi mengalahkan rekor tersimpan. */
export function findNewPr(
  session: WorkoutSession,
  exercises: ReadonlyArray<Exercise>,
  records: Record<string, PersonalRecord>,
): SummaryPr | null {
  const candidates = computePersonalRecords([session], exercises);
  const names = nameById(exercises);
  for (const [id, candidate] of Object.entries(candidates)) {
    const previous = records[id];
    if (previous !== undefined && !isBetterRecord(candidate, previous)) continue;
    return { exerciseName: names.get(id) ?? id, valueLabel: recordValueLabel(candidate) };
  }
  return null;
}

/** Rakit MockSummary presentasional dari sesi + koreksi (status via progressCalc). */
export function toSummaryData(source: SummarySource, corrections: SummaryCorrections): MockSummary {
  const corrected = applyCorrections(source.session, source.exercises, corrections);
  const status = resolveSessionStatus(corrected, source.workout);
  return {
    status,
    name: SUMMARY_NAME,
    durationLabel: formatDuration(corrected.startedAt, corrected.finishedAt),
    setsDone: countCompletedSets(corrected.sets),
    setsTotal: plannedSets(source.workout, corrected),
    repsDone: corrected.sets.reduce((total, set) => total + set.completedReps, 0),
    pr: findNewPr(corrected, source.exercises, source.records),
    exercises: toSummaryExercises(corrected, source.exercises),
    allSetsDone: status === 'completed',
  };
}
