// Fit Flow — Helper & adapter ViewModel Pengaturan (PBI-3.3).

import type { UserGoals } from '../models/progress.js';
import { exportBackup, importBackup } from '../repositories/backupRepo.js';
import { loadUserGoals, saveUserGoals } from '../repositories/historyRepo.js';

export const TARGET_MIN = 1;
export const TARGET_MAX = 7;

export interface SettingsAdapter {
  loadUserGoals: () => ReturnType<typeof loadUserGoals>;
  saveUserGoals: (goals: UserGoals) => ReturnType<typeof saveUserGoals>;
  exportBackup: (filename: string) => ReturnType<typeof exportBackup>;
  importBackup: () => ReturnType<typeof importBackup>;
  now: () => Date;
}

export const defaultSettingsAdapter: SettingsAdapter = {
  loadUserGoals: () => loadUserGoals(),
  saveUserGoals: (goals) => saveUserGoals(goals),
  exportBackup: (filename) => exportBackup(filename),
  importBackup: () => importBackup(),
  now: () => new Date(),
};

export function latestWeight(goals: UserGoals): number | null {
  let latest: { date: string; weightKg: number } | null = null;
  for (const log of goals.weightLogs) {
    if (latest === null || log.date > latest.date) latest = log;
  }
  return latest?.weightKg ?? goals.startWeightKg;
}

export function exportFilename(now: Date): string {
  return `fitflow-backup-${now.toISOString().slice(0, 10)}.json`;
}

export function clampTarget(next: number, fallback: number): number {
  if (!Number.isFinite(next)) return fallback;
  return Math.min(TARGET_MAX, Math.max(TARGET_MIN, Math.round(next)));
}
