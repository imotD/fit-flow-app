// Fit Flow — Helper murni parse/serialize JSON storage (PBI-2.2).
// Aturan: JSON korup -> json_parse_error, data lama DIBIARKAN (tidak auto-wipe).

import { err, isOk, ok, type Result } from '../models/result.js';

import { getStorage, removeStorage, setStorage } from '../native/storageBridge.js';

/**
 * Adapter storage minimal untuk dependency injection (test in-memory).
 * Default memakai storageBridge asli (workout.storage).
 */
export interface StorageAdapter {
  get(key: string): Promise<Result<string | null>>;
  set(key: string, value: string): Promise<Result<void>>;
  remove(key: string): Promise<Result<void>>;
}

/** Adapter default berbasis SharedPreferences native. */
export const defaultStorageAdapter: StorageAdapter = {
  get: getStorage,
  set: setStorage,
  remove: removeStorage,
};

/**
 * Baca & parse JSON dari satu key. `null` (belum ada) -> data `fallback`.
 * JSON korup -> `json_parse_error` tanpa menyentuh/menghapus data di disk.
 */
export async function readJson<T>(
  adapter: StorageAdapter,
  key: string,
  fallback: T,
): Promise<Result<T>> {
  const raw = await adapter.get(key);
  if (!isOk(raw)) return raw;
  if (raw.data === null) return ok(fallback);
  try {
    return ok(JSON.parse(raw.data) as T);
  } catch (cause) {
    return err({
      code: 'json_parse_error',
      message: `JSON korup pada key "${key}"`,
      cause,
    });
  }
}

/** Serialize & tulis JSON ke satu key sebagai string. */
export async function writeJson(
  adapter: StorageAdapter,
  key: string,
  value: unknown,
): Promise<Result<void>> {
  let payload: string;
  try {
    payload = JSON.stringify(value);
  } catch (cause) {
    return err({
      code: 'json_parse_error',
      message: `Gagal serialize JSON key "${key}"`,
      cause,
    });
  }
  return adapter.set(key, payload);
}

/** Hapus satu key storage. */
export function removeKey(
  adapter: StorageAdapter,
  key: string,
): Promise<Result<void>> {
  return adapter.remove(key);
}

/** Pastikan nilai parsed berupa array (guard bentuk data korup). */
export function asArray<T>(value: unknown, key: string): Result<T[]> {
  if (Array.isArray(value)) return ok(value as T[]);
  return err({
    code: 'json_parse_error',
    message: `Data pada key "${key}" bukan array`,
    cause: value,
  });
}
