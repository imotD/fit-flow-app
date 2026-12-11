// Fit Flow — Test useSettingsVM dengan adapter injected (PBI-3.3). Tanpa repo asli.

import { act, renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it, vi } from 'vitest';

import type { BackupPayload, UserGoals } from '../../models/progress.js';
import { err, ok } from '../../models/result.js';

import type { SettingsAdapter } from '../settingsHelpers.js';
import { useSettingsVM } from '../useSettingsVM.js';

const NOW = new Date('2026-12-11T08:00:00.000Z');

const BASE_GOALS: UserGoals = {
  weeklySessionTarget: 3,
  startWeightKg: 82,
  targetWeightKg: 74,
  weightLogs: [
    { date: '2026-12-01', weightKg: 80 },
    { date: '2026-12-08', weightKg: 79 },
  ],
  defaultMuted: false,
  audioLanguage: 'en',
  themeMode: 'system',
};

function payload(goals: UserGoals): BackupPayload {
  return {
    schemaVersion: 1,
    exportedAt: NOW.toISOString(),
    data: {
      exercises_custom: [],
      workouts_custom: [],
      last_weights: {},
      history_YYYY_MM: {},
      personal_records: {},
      user_goals: goals,
      active_session_draft: null,
    },
  };
}

function makeAdapter(overrides: Partial<SettingsAdapter> = {}): SettingsAdapter {
  return {
    loadUserGoals: vi.fn(async () => ok(BASE_GOALS)),
    saveUserGoals: vi.fn(async (goals: UserGoals) => ok(goals)),
    exportBackup: vi.fn(async () => ok(payload(BASE_GOALS))),
    importBackup: vi.fn(async () => ok(payload(BASE_GOALS))),
    now: () => NOW,
    ...overrides,
  };
}

describe('useSettingsVM', () => {
  it('memuat user_goals & menghitung berat terbaru', async () => {
    const { result } = renderHook(() => useSettingsVM(makeAdapter()));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.goals.weeklySessionTarget).toBe(3);
    expect(result.current.currentWeightKg).toBe(79);
    expect(result.current.resolvedTheme).toBe('light');
  });

  it('set tema gelap: persist user_goals & resolve .dark', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useSettingsVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setThemeMode('dark'));
    await waitFor(() => expect(result.current.resolvedTheme).toBe('dark'));
    expect(adapter.saveUserGoals).toHaveBeenCalledWith(
      expect.objectContaining({ themeMode: 'dark' }),
    );
  });

  it('target sesi di-clamp 1–7 sebelum persist', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useSettingsVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setWeeklyTarget(99));
    await waitFor(() =>
      expect(adapter.saveUserGoals).toHaveBeenCalledWith(
        expect.objectContaining({ weeklySessionTarget: 7 }),
      ),
    );
  });

  it('gagal simpan -> status error', async () => {
    const adapter = makeAdapter({
      saveUserGoals: vi.fn(async () =>
        err<UserGoals>({ code: 'native_bridge_error', message: 'gagal simpan' }),
      ),
    });
    const { result } = renderHook(() => useSettingsVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setDefaultMuted(true));
    await waitFor(() => expect(result.current.status?.tone).toBe('error'));
    expect(result.current.status?.message).toBe('gagal simpan');
  });

  it('export JSON via SAF memberi feedback sukses', async () => {
    const adapter = makeAdapter();
    const { result } = renderHook(() => useSettingsVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.exportData());
    await waitFor(() => expect(result.current.status?.tone).toBe('success'));
    expect(adapter.exportBackup).toHaveBeenCalledWith('fitflow-backup-2026-12-11.json');
  });

  it('import JSON memuat ulang goals dari backup', async () => {
    const loadUserGoals = vi
      .fn()
      .mockResolvedValueOnce(ok(BASE_GOALS))
      .mockResolvedValueOnce(ok({ ...BASE_GOALS, themeMode: 'dark' }));
    const adapter = makeAdapter({ loadUserGoals });
    const { result } = renderHook(() => useSettingsVM(adapter));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.importData());
    await waitFor(() => expect(result.current.goals.themeMode).toBe('dark'));
    expect(result.current.status?.tone).toBe('success');
  });
});
