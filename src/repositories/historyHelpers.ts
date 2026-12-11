// Fit Flow — Helper murni history/goals (PBI-3.2).
import { err, ok, type Result } from '../models/result.js';
import type { PersonalRecord, UserGoals, WorkoutSession } from '../models/progress.js';

export const DEFAULT_USER_GOALS: UserGoals = {
  weeklySessionTarget: 3,
  startWeightKg: null,
  targetWeightKg: null,
  weightLogs: [],
  defaultMuted: false,
  audioLanguage: 'en',
  themeMode: 'system',
};

export function monthFromIso(iso: string): Result<string> {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return err({ code: 'validation_error', message: `Tanggal tidak valid: ${iso}` });
  }
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return ok(`${y}-${m}`);
}

export function isRecordObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function isBetterRecord(next: PersonalRecord, prev: PersonalRecord): boolean {
  if (next.equipment === 'dumbbell') {
    const nw = next.maxWeightKg ?? -1;
    const pw = prev.maxWeightKg ?? -1;
    if (nw !== pw) return nw > pw;
  }
  return next.repsAtMax > prev.repsAtMax;
}

export function mergePersonalRecords(
  current: Record<string, PersonalRecord>,
  incoming: Record<string, PersonalRecord>,
): Record<string, PersonalRecord> {
  const merged = { ...current };
  for (const [id, rec] of Object.entries(incoming)) {
    const prev = merged[id];
    if (!prev || isBetterRecord(rec, prev)) merged[id] = rec;
  }
  return merged;
}

export function collectLastWeights(session: WorkoutSession): Record<string, number> {
  const out: Record<string, number> = {};
  for (const set of session.sets) {
    if (typeof set.weightKg === 'number') out[set.exerciseId] = set.weightKg;
  }
  return out;
}
