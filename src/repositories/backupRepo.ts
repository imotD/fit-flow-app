// Fit Flow — Export/Import backup JSON via SAF dengan atomic rollback (PBI-3.2).
import { err, isOk, ok, type Result } from '../models/result.js';
import type { BackupPayload, StorageData } from '../models/progress.js';
import {
  exportJsonFile, getAllStorageKeys, getStorage, importJsonFile, removeStorage, setStorage,
} from '../native/nativeBridge.js';
import {
  assignKey, emptyStorageData, flattenData, isObject, parseJsonValue, SCHEMA_VERSION, validatePayload,
} from './backupPayload.js';

async function collectStorageData(): Promise<Result<StorageData>> {
  const keysRes = await getAllStorageKeys();
  if (!isOk(keysRes)) return keysRes;
  const data = emptyStorageData();
  for (const key of keysRes.data) {
    const raw = await getStorage(key);
    if (!isOk(raw)) return raw;
    if (raw.data === null) continue;
    const parsed = parseJsonValue(raw.data, key);
    if (!isOk(parsed)) return parsed;
    assignKey(data, key, parsed.data);
  }
  return ok(data);
}

/** Export seluruh storage ke file JSON via SAF. */
export async function exportBackup(filename: string): Promise<Result<BackupPayload>> {
  const dataRes = await collectStorageData();
  if (!isOk(dataRes)) return dataRes;
  const payload: BackupPayload = { schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data: dataRes.data };
  const writeRes = await exportJsonFile(filename, JSON.stringify(payload));
  if (!isOk(writeRes)) return writeRes;
  return ok(payload);
}

async function snapshotAllKeys(): Promise<Result<Array<[string, string | null]>>> {
  const keysRes = await getAllStorageKeys();
  if (!isOk(keysRes)) return keysRes;
  const snap: Array<[string, string | null]> = [];
  for (const key of keysRes.data) {
    const raw = await getStorage(key);
    if (!isOk(raw)) return raw;
    snap.push([key, raw.data]);
  }
  return ok(snap);
}

async function restoreSnapshot(snap: Array<[string, string | null]>): Promise<Result<void>> {
  for (const [key, value] of snap) {
    const res = value === null ? await removeStorage(key) : await setStorage(key, value);
    if (!isOk(res)) return res;
  }
  return ok(undefined);
}

async function removeCreated(keys: string[], before: Set<string>): Promise<void> {
  for (const key of keys) {
    if (!before.has(key)) await removeStorage(key);
  }
}

/** Import backup JSON via SAF. Atomic rollback bila tulis gagal di tengah. */
export async function importBackup(): Promise<Result<BackupPayload>> {
  const fileRes = await importJsonFile();
  if (!isOk(fileRes)) return fileRes;
  let parsed: unknown;
  try {
    parsed = JSON.parse(fileRes.data) as unknown;
  } catch (cause) {
    return err({ code: 'json_parse_error', message: 'File backup JSON korup', cause });
  }
  const payloadRes = validatePayload(parsed);
  if (!isOk(payloadRes)) return payloadRes; // data lama tidak disentuh

  const snapRes = await snapshotAllKeys();
  if (!isOk(snapRes)) return snapRes;
  const beforeKeys = new Set(snapRes.data.map(([k]) => k));
  const entries = flattenData(payloadRes.data.data);

  for (const [key, value] of entries) {
    const writeRes = await setStorage(key, value);
    if (!isOk(writeRes)) {
      await restoreSnapshot(snapRes.data);
      await removeCreated(entries.map(([k]) => k), beforeKeys);
      return writeRes;
    }
  }
  // hapus key lama yang tidak ada di payload (stale history/draft)
  const payloadKeys = new Set(entries.map(([k]) => k));
  for (const key of beforeKeys) {
    if (payloadKeys.has(key)) continue;
    const delRes = await removeStorage(key);
    if (!isOk(delRes)) {
      await restoreSnapshot(snapRes.data);
      await removeCreated(entries.map(([k]) => k), beforeKeys);
      return delRes;
    }
  }
  return ok(payloadRes.data);
}
