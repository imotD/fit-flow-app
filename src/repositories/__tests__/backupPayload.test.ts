// Fit Flow — Test backupPayload validation (PBI-3.2)
import { describe, expect, it } from 'vitest';
import type { StorageData } from '../../models/progress.js';
import { flattenData, validatePayload } from '../backupPayload.js';

const baseData: StorageData = {
  exercises_custom: [],
  workouts_custom: [],
  last_weights: {},
  history_YYYY_MM: {},
  personal_records: {},
  user_goals: {
    weeklySessionTarget: 3,
    startWeightKg: null,
    targetWeightKg: null,
    weightLogs: [],
    defaultMuted: false,
    audioLanguage: 'en',
    themeMode: 'system',
  },
  active_session_draft: null,
};

describe('validatePayload', () => {
  it('rejects history_YYYY_MM string sub-shape mismatch', () => {
    const res = validatePayload({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: { ...baseData, history_YYYY_MM: 'oops' },
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('validation_error');
  });

  it('rejects non-object last_weights', () => {
    const res = validatePayload({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: { ...baseData, last_weights: [] },
    });
    expect(res.ok).toBe(false);
  });

  it('accepts valid payload', () => {
    const res = validatePayload({ schemaVersion: 1, exportedAt: '2026-06-10T00:00:00.000Z', data: baseData });
    expect(res.ok).toBe(true);
  });
});

describe('flattenData', () => {
  it('skips invalid history value instead of expanding string', () => {
    const bad = { ...baseData, history_YYYY_MM: 'oops' as unknown as Record<string, never[]> };
    const entries = flattenData(bad);
    const keys = entries.map(([k]) => k);
    expect(keys).not.toContain('0');
    expect(keys.some((k) => k.startsWith('history_'))).toBe(false);
  });
});
