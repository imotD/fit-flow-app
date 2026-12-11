// Fit Flow — ViewModel Pengaturan (PBI-3.3): goals, tema, audio, backup.
// Persistensi via historyRepo (user_goals); Export/Import via backupRepo SAF.

import { useCallback, useEffect, useMemo, useState } from '@lynx-js/react';

import type { UserGoals } from '../models/progress.js';
import { isOk } from '../models/result.js';
import { DEFAULT_USER_GOALS } from '../repositories/historyRepo.js';

import {
  clampTarget,
  defaultSettingsAdapter,
  exportFilename,
  latestWeight,
  type SettingsAdapter,
} from './settingsHelpers.js';

export type SettingsStatusTone = 'info' | 'success' | 'error';
export type SettingsThemeMode = UserGoals['themeMode'];
export type SettingsAudioLanguage = UserGoals['audioLanguage'];

export interface SettingsStatus {
  tone: SettingsStatusTone;
  message: string;
}

export interface SettingsVM {
  goals: UserGoals;
  resolvedTheme: 'light' | 'dark';
  currentWeightKg: number | null;
  loading: boolean;
  status: SettingsStatus | null;
  setWeeklyTarget: (next: number) => void;
  setThemeMode: (mode: SettingsThemeMode) => void;
  setAudioLanguage: (language: SettingsAudioLanguage) => void;
  setDefaultMuted: (muted: boolean) => void;
  exportData: () => void;
  importData: () => void;
}

export function useSettingsVM(adapter: SettingsAdapter = defaultSettingsAdapter): SettingsVM {
  const [goals, setGoals] = useState<UserGoals>(DEFAULT_USER_GOALS);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<SettingsStatus | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await adapter.loadUserGoals();
      if (!active) return;
      if (isOk(result)) setGoals(result.data);
      else setStatus({ tone: 'error', message: result.error.message });
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [adapter]);

  const persist = useCallback(
    async (next: UserGoals) => {
      setGoals(next);
      const result = await adapter.saveUserGoals(next);
      if (!isOk(result)) setStatus({ tone: 'error', message: result.error.message });
    },
    [adapter],
  );

  const update = useCallback(
    (patch: Partial<UserGoals>) => {
      void persist({ ...goals, ...patch });
    },
    [goals, persist],
  );

  const setWeeklyTarget = useCallback(
    (next: number) => update({ weeklySessionTarget: clampTarget(next, goals.weeklySessionTarget) }),
    [update, goals.weeklySessionTarget],
  );
  const setThemeMode = useCallback(
    (mode: SettingsThemeMode) => update({ themeMode: mode }),
    [update],
  );
  const setAudioLanguage = useCallback(
    (language: SettingsAudioLanguage) => update({ audioLanguage: language }),
    [update],
  );
  const setDefaultMuted = useCallback(
    (muted: boolean) => update({ defaultMuted: muted }),
    [update],
  );

  const exportData = useCallback(() => {
    void (async () => {
      setStatus({ tone: 'info', message: 'Mengekspor data…' });
      const result = await adapter.exportBackup(exportFilename(adapter.now()));
      setStatus(
        isOk(result)
          ? { tone: 'success', message: 'Backup JSON tersimpan.' }
          : { tone: 'error', message: result.error.message },
      );
    })();
  }, [adapter]);

  const importData = useCallback(() => {
    void (async () => {
      setStatus({ tone: 'info', message: 'Memulihkan backup…' });
      const result = await adapter.importBackup();
      if (!isOk(result)) {
        setStatus({ tone: 'error', message: result.error.message });
        return;
      }
      const reloaded = await adapter.loadUserGoals();
      if (isOk(reloaded)) setGoals(reloaded.data);
      setStatus({ tone: 'success', message: 'Backup dipulihkan.' });
    })();
  }, [adapter]);

  const resolvedTheme = goals.themeMode === 'dark' ? 'dark' : 'light';
  const currentWeightKg = useMemo(() => latestWeight(goals), [goals]);

  return {
    goals,
    resolvedTheme,
    currentWeightKg,
    loading,
    status,
    setWeeklyTarget,
    setThemeMode,
    setAudioLanguage,
    setDefaultMuted,
    exportData,
    importData,
  };
}
