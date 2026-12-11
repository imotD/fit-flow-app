// Fit Flow — Estimasi durasi workout nyata (murni, tanpa IO/side-effect).
// Durasi = Σ set × (reps × totalTempo + rest). Tempo [naik, tahan, turun] detik.

import type { Workout } from '../models/workout.js';

/** Total detik per set untuk satu item: reps × (naik+tahan+turun) + istirahat. */
function itemSeconds(sets: number, reps: number, tempo: readonly number[], restSeconds: number): number {
  const tempoTotal = (tempo[0] ?? 0) + (tempo[1] ?? 0) + (tempo[2] ?? 0);
  return sets * (reps * tempoTotal + restSeconds);
}

/** Estimasi total detik seluruh set pada workout. */
export function estimateWorkoutSeconds(workout: Workout): number {
  return workout.items.reduce(
    (sum, item) => sum + itemSeconds(item.sets, item.reps, item.tempo, item.restSeconds),
    0,
  );
}

/** Estimasi durasi dalam menit bulat, minimal 1 menit. */
export function estimateWorkoutMinutes(workout: Workout): number {
  return Math.max(1, Math.round(estimateWorkoutSeconds(workout) / 60));
}
