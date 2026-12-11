// Fit Flow — Draft sesi aktif (PBI-2.4). Autosave tiap set tuntas, bukan per tick.
import { STORAGE_KEYS } from '../config/constants.js';
import { isOk, ok, type Result } from '../models/result.js';
import type { ActiveSessionDraft } from '../models/progress.js';
import { defaultStorageAdapter, readJson, removeKey, writeJson, type StorageAdapter } from './storageJson.js';

export async function loadActiveDraft(
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<ActiveSessionDraft | null>> {
  return readJson<ActiveSessionDraft | null>(adapter, STORAGE_KEYS.activeSessionDraft, null);
}

export async function saveActiveDraft(
  draft: ActiveSessionDraft,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<void>> {
  return writeJson(adapter, STORAGE_KEYS.activeSessionDraft, draft);
}

export async function clearActiveDraft(
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<void>> {
  const res = await removeKey(adapter, STORAGE_KEYS.activeSessionDraft);
  if (!isOk(res)) return res;
  return ok(undefined);
}
