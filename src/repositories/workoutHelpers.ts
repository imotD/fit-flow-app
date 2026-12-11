// Fit Flow — Helper murni workoutRepo (PBI-2.2): clone, id, bawaan.
// Dipisah agar workoutRepo.ts tetap <150 baris (AGENTS Clean Code).

import builtinWorkoutsJson from '../data/workouts.json' with { type: 'json' };
import type { Workout, WorkoutItem } from '../models/workout.js';

const RAW_BUILTIN = builtinWorkoutsJson as unknown as Workout[];

/** Deep clone item (tempo tuple disalin, tidak berbagi referensi). */
export function cloneItems(items: WorkoutItem[]): WorkoutItem[] {
  return items.map((item) => ({
    ...item,
    tempo: [item.tempo[0], item.tempo[1], item.tempo[2]],
  }));
}

/** 3 workout bawaan read-only (deep clone agar tidak termutasi). */
export function builtInWorkouts(): Workout[] {
  return RAW_BUILTIN.map((workout) => ({
    ...workout,
    items: cloneItems(workout.items),
    isBuiltIn: true,
  }));
}

/** Id unik baru untuk workout custom. */
export function newWorkoutId(): string {
  const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;
  if (cryptoObj?.randomUUID !== undefined) return cryptoObj.randomUUID();
  return `w_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}
