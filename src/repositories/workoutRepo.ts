// Fit Flow — Repository Workout (PBI-2.2).
// 3 workout bawaan (read-only) + workouts_custom (CRUD). Bawaan tak pernah ditulis.

import { STORAGE_KEYS } from '../config/constants.js';
import { err, isOk, ok, type Result } from '../models/result.js';
import type { Workout } from '../models/workout.js';

import {
  asArray,
  defaultStorageAdapter,
  readJson,
  removeKey,
  writeJson,
  type StorageAdapter,
} from './storageJson.js';
import { validateWorkout } from './validateWorkout.js';
import { builtInWorkouts, cloneItems, newWorkoutId } from './workoutHelpers.js';

async function loadCustom(adapter: StorageAdapter): Promise<Result<Workout[]>> {
  const parsed = await readJson<unknown>(
    adapter,
    STORAGE_KEYS.workoutsCustom,
    [],
  );
  if (!isOk(parsed)) return parsed;
  return asArray<Workout>(parsed.data, STORAGE_KEYS.workoutsCustom);
}

async function persistCustom(
  adapter: StorageAdapter,
  list: Workout[],
): Promise<Result<Workout[]>> {
  const write = await writeJson(adapter, STORAGE_KEYS.workoutsCustom, list);
  if (!isOk(write)) return write;
  return ok(list);
}

/** Daftar seluruh workout (3 bawaan + custom). */
export async function listWorkouts(
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Workout[]>> {
  const custom = await loadCustom(adapter);
  if (!isOk(custom)) return custom;
  return ok([...builtInWorkouts(), ...custom.data]);
}

/** Ambil satu workout berdasarkan id (bawaan atau custom). */
export async function getWorkout(
  id: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Workout>> {
  const list = await listWorkouts(adapter);
  if (!isOk(list)) return list;
  const found = list.data.find((workout) => workout.id === id);
  if (found === undefined) {
    return err({ code: 'not_found', message: `Workout "${id}" tidak ditemukan` });
  }
  return ok(found);
}

/** Salin workout apa pun menjadi custom baru (id baru, copiedFromId diisi). */
export async function copyBuiltIn(
  id: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Workout>> {
  return duplicateWorkout(id, adapter);
}

/** Duplikasi workout (bawaan/custom) menjadi custom baru. */
export async function duplicateWorkout(
  id: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Workout>> {
  const source = await getWorkout(id, adapter);
  if (!isOk(source)) return source;
  const copy: Workout = {
    id: newWorkoutId(),
    name: `${source.data.name} (Salinan)`,
    isBuiltIn: false,
    copiedFromId: source.data.id,
    items: cloneItems(source.data.items),
    updatedAt: new Date().toISOString(),
  };
  return saveCustom(copy, adapter);
}

/** Simpan workout custom (buat baru / ubah). Bawaan ditolak. */
export async function saveCustom(
  workout: Workout,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<Workout>> {
  if (workout.isBuiltIn) {
    return err({
      code: 'validation_error',
      message: 'Workout bawaan bersifat read-only',
    });
  }
  const valid = validateWorkout(workout);
  if (!isOk(valid)) return valid;
  const custom = await loadCustom(adapter);
  if (!isOk(custom)) return custom;
  const persisted: Workout = {
    ...workout,
    name: workout.name.trim(),
    isBuiltIn: false,
    items: cloneItems(workout.items),
    updatedAt: new Date().toISOString(),
  };
  const others = custom.data.filter((entry) => entry.id !== persisted.id);
  const persistedList = await persistCustom(adapter, [...others, persisted]);
  if (!isOk(persistedList)) return persistedList;
  return ok(persisted);
}

/** Hapus satu workout custom (bawaan tidak tersentuh). */
export async function deleteCustom(
  id: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<void>> {
  const custom = await loadCustom(adapter);
  if (!isOk(custom)) return custom;
  const next = custom.data.filter((entry) => entry.id !== id);
  if (next.length === custom.data.length) {
    return err({ code: 'not_found', message: `Workout custom "${id}" tidak ada` });
  }
  if (next.length === 0) return removeKey(adapter, STORAGE_KEYS.workoutsCustom);
  const persisted = await persistCustom(adapter, next);
  if (!isOk(persisted)) return persisted;
  return ok(undefined);
}
