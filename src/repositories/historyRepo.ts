// Fit Flow — Repository riwayat, PR, goals, & pemulihan draft (PBI-3.2).
import { STORAGE_KEYS, historyKey } from '../config/constants.js';
import { computePersonalRecords } from '../engine/progressCalc.js';
import { err, isOk, ok, type Result } from '../models/result.js';
import type { ActiveSessionDraft, PersonalRecord, UserGoals, WorkoutSession } from '../models/progress.js';
import type { Exercise } from '../models/workout.js';
import { asArray, defaultStorageAdapter, readJson, removeKey, writeJson, type StorageAdapter } from './storageJson.js';
import { collectLastWeights, DEFAULT_USER_GOALS, isRecordObject, mergePersonalRecords, monthFromIso } from './historyHelpers.js';

export { DEFAULT_USER_GOALS, monthFromIso } from './historyHelpers.js';

export async function loadMonthHistory(
  month: string,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<WorkoutSession[]>> {
  const parsed = await readJson<unknown>(adapter, historyKey(month), []);
  if (!isOk(parsed)) return parsed;
  return asArray<WorkoutSession>(parsed.data, historyKey(month));
}

async function saveMonthHistory(month: string, sessions: WorkoutSession[], adapter: StorageAdapter): Promise<Result<void>> {
  return writeJson(adapter, historyKey(month), sessions);
}

export async function loadLastWeights(adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<Record<string, number>>> {
  const parsed = await readJson<unknown>(adapter, STORAGE_KEYS.lastWeights, {});
  if (!isOk(parsed)) return parsed;
  if (!isRecordObject(parsed.data)) return err({ code: 'json_parse_error', message: 'last_weights bukan object' });
  return ok(parsed.data as Record<string, number>);
}

export async function loadPersonalRecords(adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<Record<string, PersonalRecord>>> {
  const parsed = await readJson<unknown>(adapter, STORAGE_KEYS.personalRecords, {});
  if (!isOk(parsed)) return parsed;
  if (!isRecordObject(parsed.data)) return err({ code: 'json_parse_error', message: 'personal_records bukan object' });
  return ok(parsed.data as Record<string, PersonalRecord>);
}

/** Append sesi selesai ke history_YYYY_MM + update last_weights & PR. */
export async function appendCompletedSession(
  session: WorkoutSession,
  exercises: ReadonlyArray<Exercise>,
  adapter: StorageAdapter = defaultStorageAdapter,
): Promise<Result<WorkoutSession>> {
  const monthRes = monthFromIso(session.finishedAt);
  if (!isOk(monthRes)) return monthRes;
  const historyRes = await loadMonthHistory(monthRes.data, adapter);
  if (!isOk(historyRes)) return historyRes;
  const nextHistory = [...historyRes.data.filter((s) => s.id !== session.id), session];
  const writeHist = await saveMonthHistory(monthRes.data, nextHistory, adapter);
  if (!isOk(writeHist)) return writeHist;

  const lw = await loadLastWeights(adapter);
  if (!isOk(lw)) return lw;
  const lwWrite = await writeJson(adapter, STORAGE_KEYS.lastWeights, { ...lw.data, ...collectLastWeights(session) });
  if (!isOk(lwWrite)) return lwWrite;

  const pr = await loadPersonalRecords(adapter);
  if (!isOk(pr)) return pr;
  const incoming = computePersonalRecords([session], exercises);
  const prWrite = await writeJson(adapter, STORAGE_KEYS.personalRecords, mergePersonalRecords(pr.data, incoming));
  if (!isOk(prWrite)) return prWrite;
  return ok(session);
}

export async function loadUserGoals(adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<UserGoals>> {
  const parsed = await readJson<unknown>(adapter, STORAGE_KEYS.userGoals, DEFAULT_USER_GOALS);
  if (!isOk(parsed)) return parsed;
  if (!isRecordObject(parsed.data)) return err({ code: 'json_parse_error', message: 'user_goals bukan object' });
  return ok({ ...DEFAULT_USER_GOALS, ...(parsed.data as Partial<UserGoals>) });
}

export async function saveUserGoals(goals: UserGoals, adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<UserGoals>> {
  const write = await writeJson(adapter, STORAGE_KEYS.userGoals, goals);
  if (!isOk(write)) return write;
  return ok(goals);
}

export async function loadActiveDraft(adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<ActiveSessionDraft | null>> {
  return readJson<ActiveSessionDraft | null>(adapter, STORAGE_KEYS.activeSessionDraft, null);
}

/** Hapus draft setelah commit sesi berhasil. */
export async function clearActiveDraft(adapter: StorageAdapter = defaultStorageAdapter): Promise<Result<void>> {
  const res = await removeKey(adapter, STORAGE_KEYS.activeSessionDraft);
  if (!isOk(res)) return res;
  return ok(undefined);
}
