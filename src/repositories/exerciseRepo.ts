// Fit Flow — Repository Gerakan (PBI-2.2).
// Gabung 20 gerakan bawaan + custom (exercises_custom); custom override id bawaan.
// Resolusi images: JSON menyimpan path relatif, repo memetakan ke URL aset Lynx.

import { STORAGE_KEYS } from '../config/constants.js';
import builtinExercisesJson from '../data/exercises.json' with { type: 'json' };
import { err, isOk, ok, type Result } from '../models/result.js';
import type { Exercise } from '../models/workout.js';

import { BUILTIN_IMAGES, type ExerciseImagePair } from './exerciseImages.js';
import {
  asArray,
  defaultStorageAdapter,
  readJson,
  writeJson,
  type StorageAdapter,
} from './storageJson.js';

/** Bentuk mentah gerakan bawaan dari JSON (images path relatif). */
interface RawExercise extends Omit<Exercise, 'images'> {
  images: { start: string; end: string } | null;
}

const RAW_BUILTIN = builtinExercisesJson as unknown as RawExercise[];

/** Ubah path relatif JSON ke URL aset; fallback null -> siluet ExerciseVisual. */
function resolveImages(exercise: RawExercise): Exercise['images'] {
  if (exercise.images === null) return null;
  const url: ExerciseImagePair | undefined = BUILTIN_IMAGES[exercise.id];
  // ponytail: jika aset tidak terdaftar, biarkan null (ExerciseVisual siluet).
  return url ?? null;
}

function toExercise(raw: RawExercise): Exercise {
  return {
    id: raw.id,
    name: raw.name,
    equipment: raw.equipment,
    muscleGroup: raw.muscleGroup,
    targetMuscles: raw.targetMuscles,
    isUnilateral: raw.isUnilateral,
    instructions: raw.instructions,
    images: resolveImages(raw),
    isBuiltIn: raw.isBuiltIn,
  };
}

const BUILTIN_EXERCISES: Exercise[] = RAW_BUILTIN.map(toExercise);

/** Gabung bawaan + custom; custom dengan id sama menimpa bawaan. */
function mergeExercises(custom: Exercise[]): Exercise[] {
  const byId = new Map<string, Exercise>();
  for (const exercise of BUILTIN_EXERCISES) byId.set(exercise.id, exercise);
  for (const exercise of custom) byId.set(exercise.id, exercise);
  return Array.from(byId.values());
}

async function loadCustom(adapter: StorageAdapter): Promise<Result<Exercise[]>> {
  const parsed = await readJson<unknown>(
    adapter,
    STORAGE_KEYS.exercisesCustom,
    [],
  );
  if (!isOk(parsed)) return parsed;
  return asArray<Exercise>(parsed.data, STORAGE_KEYS.exercisesCustom);
}

/** Daftar seluruh gerakan (bawaan + custom ter-merge). */
export async function listExercises(
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Exercise[]>> {
  const custom = await loadCustom(adapter);
  if (!isOk(custom)) return custom;
  return ok(mergeExercises(custom.data));
}

/** Ambil satu gerakan berdasarkan id dari hasil merge. */
export async function getExercise(
  id: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Exercise>> {
  const list = await listExercises(adapter);
  if (!isOk(list)) return list;
  const found = list.data.find((exercise) => exercise.id === id);
  if (found === undefined) {
    return err({ code: 'not_found', message: `Gerakan "${id}" tidak ditemukan` });
  }
  return ok(found);
}

/** Validasi minimal gerakan custom sebelum simpan. */
function validateCustomExercise(exercise: Exercise): Result<Exercise> {
  if (typeof exercise.name !== 'string' || exercise.name.trim().length === 0) {
    return err({ code: 'validation_error', message: 'Nama gerakan tidak boleh kosong' });
  }
  if (typeof exercise.id !== 'string' || exercise.id.length === 0) {
    return err({ code: 'validation_error', message: 'Id gerakan kosong' });
  }
  return ok(exercise);
}

/** Simpan gerakan custom (tambah/ubah) ke exercises_custom. */
export async function saveCustomExercise(
  exercise: Exercise,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Exercise>> {
  const valid = validateCustomExercise(exercise);
  if (!isOk(valid)) return valid;
  const custom = await loadCustom(adapter);
  if (!isOk(custom)) return custom;
  const persisted: Exercise = {
    ...exercise,
    name: exercise.name.trim(),
    isBuiltIn: false,
    images: null,
  };
  const others = custom.data.filter((entry) => entry.id !== persisted.id);
  const write = await writeJson(
    adapter,
    STORAGE_KEYS.exercisesCustom,
    [...others, persisted],
  );
  if (!isOk(write)) return write;
  return ok(persisted);
}
