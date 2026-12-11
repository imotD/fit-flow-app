// Fit Flow — Aturan validasi workout custom (PBI-2.2, SPEC §6/§7).
// Fungsi murni; mengembalikan Result<Workout> tanpa sentuh storage/UI.

import { REP_MAX, REP_MIN } from '../config/constants.js';
import { err, ok, type Result } from '../models/result.js';
import type { Tempo, Workout, WorkoutItem } from '../models/workout.js';

const ITEMS_MIN = 1;
const ITEMS_MAX = 10;
const SETS_MIN = 1;
const SETS_MAX = 10;
const REST_MIN = 30;
const REST_MAX = 120;
const WEIGHT_MAX = 500;

function fail(message: string): Result<Workout> {
  return err({ code: 'validation_error', message });
}

function inRange(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** defaultWeightKg: null ATAU 0..500 kelipatan 0.5. */
function isValidWeight(weight: number | null): boolean {
  if (weight === null) return true;
  if (!inRange(weight, 0, WEIGHT_MAX)) return false;
  return Math.round(weight * 2) === weight * 2;
}

/** tempo: tuple 3 angka non-negatif. */
function isValidTempo(tempo: Tempo): boolean {
  return (
    Array.isArray(tempo) &&
    tempo.length === 3 &&
    tempo.every((value) => Number.isFinite(value) && value >= 0)
  );
}

function validateItem(item: WorkoutItem, index: number): string | null {
  const tag = `items[${index}]`;
  if (typeof item.exerciseId !== 'string' || item.exerciseId.length === 0) {
    return `${tag}: exerciseId kosong`;
  }
  if (!inRange(item.sets, SETS_MIN, SETS_MAX)) {
    return `${tag}: sets harus ${SETS_MIN}..${SETS_MAX}`;
  }
  if (!inRange(item.reps, REP_MIN, REP_MAX)) {
    return `${tag}: reps harus ${REP_MIN}..${REP_MAX}`;
  }
  if (!isValidTempo(item.tempo)) return `${tag}: tempo tidak valid`;
  if (!inRange(item.restSeconds, REST_MIN, REST_MAX)) {
    return `${tag}: restSeconds harus ${REST_MIN}..${REST_MAX}`;
  }
  if (!isValidWeight(item.defaultWeightKg)) {
    return `${tag}: defaultWeightKg null atau 0..${WEIGHT_MAX} (0.5)`;
  }
  return null;
}

/**
 * Validasi keras payload workout custom sebelum disimpan.
 * Lomos -> ok(workout); gagal -> validation_error dengan pesan spesifik.
 */
export function validateWorkout(workout: Workout): Result<Workout> {
  if (typeof workout.name !== 'string' || workout.name.trim().length === 0) {
    return fail('Nama workout tidak boleh kosong');
  }
  if (!Array.isArray(workout.items)) return fail('items wajib array');
  if (workout.items.length < ITEMS_MIN || workout.items.length > ITEMS_MAX) {
    return fail(`items harus ${ITEMS_MIN}..${ITEMS_MAX} gerakan`);
  }
  for (let index = 0; index < workout.items.length; index += 1) {
    const message = validateItem(workout.items[index], index);
    if (message !== null) return fail(message);
  }
  return ok(workout);
}
