// Fit Flow — ViewModel tema tampilan (SPEC v1.0 §8 SettingsView, PBI-0.5).
// Belum persist ke storage; sumber kebenaran user_goals.themeMode menyusul PBI-3.3.

import { useCallback, useState } from '@lynx-js/react';

import type { UserGoals } from '../models/progress.js';

export type ThemeMode = UserGoals['themeMode'];
export type ResolvedTheme = Exclude<ThemeMode, 'system'>;

export interface ThemeModeVM {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
}

// ponytail: 'system' dipetakan sementara ke 'light' karena Lynx belum expose
// preferensi OS; upgrade path PBI-3.3: baca deteksi tema sistem + persist
// user_goals.themeMode lewat historyRepo (dilarang akses repo di hook ini dulu).
export function useThemeModeVM(initialMode: ThemeMode = 'system'): ThemeModeVM {
  const [mode, setModeState] = useState<ThemeMode>(initialMode);

  const resolved: ResolvedTheme = mode === 'dark' ? 'dark' : 'light';

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);

  return { mode, resolved, setMode };
}
