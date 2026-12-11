// Fit Flow — Pure helpers backup payload (PBI-3.2).
import { STORAGE_KEYS } from '../config/constants.js';
import { err, ok, type Result } from '../models/result.js';
import type { BackupPayload, StorageData } from '../models/progress.js';

export const SCHEMA_VERSION = 1 as const;

export function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function parseJsonValue(raw: string, key: string): Result<unknown> {
  try {
    return ok(JSON.parse(raw) as unknown);
  } catch (cause) {
    return err({ code: 'json_parse_error', message: `JSON korup pada key "${key}"`, cause });
  }
}

export function emptyStorageData(): StorageData {
  return {
    exercises_custom: [],
    workouts_custom: [],
    last_weights: {},
    history_YYYY_MM: {},
    personal_records: {},
    user_goals: {
      weeklySessionTarget: 3, startWeightKg: null, targetWeightKg: null,
      weightLogs: [], defaultMuted: false, audioLanguage: 'en', themeMode: 'system',
    },
    active_session_draft: null,
  };
}

export function assignKey(data: StorageData, key: string, value: unknown): void {
  if (key === STORAGE_KEYS.exercisesCustom && Array.isArray(value)) data.exercises_custom = value as StorageData['exercises_custom'];
  else if (key === STORAGE_KEYS.workoutsCustom && Array.isArray(value)) data.workouts_custom = value as StorageData['workouts_custom'];
  else if (key === STORAGE_KEYS.lastWeights && isObject(value)) data.last_weights = value as StorageData['last_weights'];
  else if (key === STORAGE_KEYS.personalRecords && isObject(value)) data.personal_records = value as StorageData['personal_records'];
  else if (key === STORAGE_KEYS.userGoals && isObject(value)) data.user_goals = value as unknown as StorageData['user_goals'];
  else if (key === STORAGE_KEYS.activeSessionDraft) data.active_session_draft = (value as StorageData['active_session_draft']) ?? null;
  else if (key.startsWith('history_') && Array.isArray(value)) data.history_YYYY_MM[key] = value as StorageData['history_YYYY_MM'][string];
}

function isStringArrayMap(v: unknown): v is Record<string, unknown[]> {
  if (!isObject(v)) return false;
  return Object.values(v).every((item) => Array.isArray(item));
}

function validateStorageData(raw: unknown): Result<StorageData> {
  if (!isObject(raw)) return err({ code: 'validation_error', message: 'data backup tidak valid' });
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r['exercises_custom'])) return err({ code: 'validation_error', message: 'exercises_custom tidak valid' });
  if (!Array.isArray(r['workouts_custom'])) return err({ code: 'validation_error', message: 'workouts_custom tidak valid' });
  if (!isObject(r['last_weights'])) return err({ code: 'validation_error', message: 'last_weights tidak valid' });
  if (!isObject(r['personal_records'])) return err({ code: 'validation_error', message: 'personal_records tidak valid' });
  if (!isObject(r['user_goals'])) return err({ code: 'validation_error', message: 'user_goals tidak valid' });
  const draft = r['active_session_draft'];
  if (!(draft === null || isObject(draft))) return err({ code: 'validation_error', message: 'active_session_draft tidak valid' });
  const hist = r['history_YYYY_MM'];
  if (!isStringArrayMap(hist)) return err({ code: 'validation_error', message: 'history_YYYY_MM tidak valid' });
  return ok(raw as unknown as StorageData);
}

export function validatePayload(raw: unknown): Result<BackupPayload> {
  if (!isObject(raw)) return err({ code: 'validation_error', message: 'Payload backup bukan object' });
  if (raw['schemaVersion'] !== SCHEMA_VERSION) return err({ code: 'validation_error', message: 'schemaVersion tidak didukung' });
  if (typeof raw['exportedAt'] !== 'string') return err({ code: 'validation_error', message: 'exportedAt tidak valid' });
  const dataRes = validateStorageData(raw['data']);
  if (!dataRes.ok) return dataRes;
  return ok({
    schemaVersion: SCHEMA_VERSION,
    exportedAt: raw['exportedAt'] as string,
    data: dataRes.data,
  });
}

export function flattenData(data: StorageData): Array<[string, string]> {
  const entries: Array<[string, string]> = [
    [STORAGE_KEYS.exercisesCustom, JSON.stringify(Array.isArray(data.exercises_custom) ? data.exercises_custom : [])],
    [STORAGE_KEYS.workoutsCustom, JSON.stringify(Array.isArray(data.workouts_custom) ? data.workouts_custom : [])],
    [STORAGE_KEYS.lastWeights, JSON.stringify(isObject(data.last_weights) ? data.last_weights : {})],
    [STORAGE_KEYS.personalRecords, JSON.stringify(isObject(data.personal_records) ? data.personal_records : {})],
    [STORAGE_KEYS.userGoals, JSON.stringify(isObject(data.user_goals) ? data.user_goals : emptyStorageData().user_goals)],
  ];
  if (data.active_session_draft && isObject(data.active_session_draft)) {
    entries.push([STORAGE_KEYS.activeSessionDraft, JSON.stringify(data.active_session_draft)]);
  }
  const hist = data.history_YYYY_MM;
  if (isObject(hist)) {
    for (const [k, v] of Object.entries(hist)) {
      if (k.startsWith('history_') && Array.isArray(v)) entries.push([k, JSON.stringify(v)]);
    }
  }
  return entries;
}
