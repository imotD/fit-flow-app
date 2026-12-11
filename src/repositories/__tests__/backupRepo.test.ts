// Fit Flow — Test backupRepo (PBI-3.2) dengan mock nativeBridge module.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
let exportSink: { filename: string; contentJson: string } | null = null;
let importPayload: string | null = null;
let failSetKey: string | null = null;
let failRemoveKey: string | null = null;

vi.mock('../../native/nativeBridge.js', () => ({
  getAllStorageKeys: async () => ({ ok: true, data: Array.from(store.keys()) }),
  getStorage: async (key: string) => ({ ok: true, data: store.has(key) ? store.get(key)! : null }),
  setStorage: async (key: string, value: string) => {
    if (failSetKey && key === failSetKey) {
      return { ok: false, error: { code: 'native_bridge_error', message: 'injected fail' } };
    }
    store.set(key, value);
    return { ok: true, data: undefined };
  },
  removeStorage: async (key: string) => {
    if (failRemoveKey && key === failRemoveKey) {
      return { ok: false, error: { code: 'native_bridge_error', message: 'injected remove fail' } };
    }
    store.delete(key);
    return { ok: true, data: undefined };
  },
  exportJsonFile: async (filename: string, contentJson: string) => {
    exportSink = { filename, contentJson };
    return { ok: true, data: undefined };
  },
  importJsonFile: async () => {
    if (importPayload === null) return { ok: false, error: { code: 'cancelled', message: 'no file' } };
    return { ok: true, data: importPayload };
  },
}));

import { exportBackup, importBackup } from '../backupRepo.js';

beforeEach(() => {
  store.clear();
  exportSink = null;
  importPayload = null;
  failSetKey = null;
  failRemoveKey = null;
});

describe('backupRepo export', () => {
  it('exports payload with schemaVersion and storage data', async () => {
    store.set('user_goals', JSON.stringify({ weeklySessionTarget: 4 }));
    store.set('history_2026_06', JSON.stringify([{ id: 's1' }]));
    const res = await exportBackup('fitflow.json');
    expect(res.ok).toBe(true);
    expect(exportSink?.filename).toBe('fitflow.json');
    if (!res.ok) return;
    expect(res.data.schemaVersion).toBe(1);
    expect(res.data.data.history_YYYY_MM['history_2026_06']).toHaveLength(1);
  });
});

describe('backupRepo import', () => {
  it('rejects corrupt JSON without touching existing data', async () => {
    store.set('last_weights', JSON.stringify({ a: 1 }));
    importPayload = '{BROKEN';
    const res = await importBackup();
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('json_parse_error');
    expect(store.get('last_weights')).toBe(JSON.stringify({ a: 1 }));
  });

  it('rejects wrong schemaVersion', async () => {
    importPayload = JSON.stringify({ schemaVersion: 2, exportedAt: 'x', data: {} });
    const res = await importBackup();
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('validation_error');
  });

  it('rolls back on mid-write failure (atomic)', async () => {
    store.set('last_weights', JSON.stringify({ keep: 1 }));
    store.set('personal_records', JSON.stringify({ pr: true }));
    importPayload = JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: {
        exercises_custom: [],
        workouts_custom: [],
        last_weights: { new: 2 },
        history_YYYY_MM: {},
        personal_records: {},
        user_goals: { weeklySessionTarget: 3, startWeightKg: null, targetWeightKg: null, weightLogs: [], defaultMuted: false, audioLanguage: 'en', themeMode: 'system' },
        active_session_draft: null,
      },
    });
    // fail when writing personal_records (after some keys written) to force rollback
    failSetKey = 'personal_records';
    const res = await importBackup();
    expect(res.ok).toBe(false);
    // original data preserved
    expect(store.get('last_weights')).toBe(JSON.stringify({ keep: 1 }));
    expect(store.get('personal_records')).toBe(JSON.stringify({ pr: true }));
  });

  it('imports valid payload and replaces storage', async () => {
    store.set('stale_key', 'old');
    importPayload = JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: {
        exercises_custom: [],
        workouts_custom: [],
        last_weights: { a: 9 },
        history_YYYY_MM: { history_2026_06: [{ id: 's1' }] },
        personal_records: {},
        user_goals: { weeklySessionTarget: 5, startWeightKg: null, targetWeightKg: null, weightLogs: [], defaultMuted: false, audioLanguage: 'en', themeMode: 'system' },
        active_session_draft: null,
      },
    });
    const res = await importBackup();
    expect(res.ok).toBe(true);
    expect(JSON.parse(store.get('last_weights')!)).toEqual({ a: 9 });
    expect(store.has('stale_key')).toBe(false);
    expect(store.has('history_2026_06')).toBe(true);
  });

  it('rolls back and removes new keys when stale-key deletion fails', async () => {
    store.set('stale_key', 'old');
    importPayload = JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: {
        exercises_custom: [],
        workouts_custom: [],
        last_weights: { a: 9 },
        history_YYYY_MM: { history_2026_06: [{ id: 's1' }] },
        personal_records: {},
        user_goals: { weeklySessionTarget: 5, startWeightKg: null, targetWeightKg: null, weightLogs: [], defaultMuted: false, audioLanguage: 'en', themeMode: 'system' },
        active_session_draft: null,
      },
    });
    failRemoveKey = 'stale_key';
    const res = await importBackup();
    expect(res.ok).toBe(false);
    expect(store.get('stale_key')).toBe('old');
    expect(store.has('history_2026_06')).toBe(false);
    expect(store.has('last_weights')).toBe(false);
  });

  it('rejects sub-shape mismatch without touching existing data', async () => {
    store.set('last_weights', JSON.stringify({ keep: 1 }));
    importPayload = JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-06-10T00:00:00.000Z',
      data: {
        exercises_custom: [],
        workouts_custom: [],
        last_weights: { a: 1 },
        history_YYYY_MM: 'oops',
        personal_records: {},
        user_goals: { weeklySessionTarget: 3, startWeightKg: null, targetWeightKg: null, weightLogs: [], defaultMuted: false, audioLanguage: 'en', themeMode: 'system' },
        active_session_draft: null,
      },
    });
    const res = await importBackup();
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('validation_error');
    expect(store.get('last_weights')).toBe(JSON.stringify({ keep: 1 }));
  });
});
