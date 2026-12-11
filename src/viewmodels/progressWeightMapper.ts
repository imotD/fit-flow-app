// Fit Flow — Mapper murni tren berat badan mingguan (PBI-3.3).

import type { WeightPoint } from '../data/mockProgress.js';
import { computeWeeklyAverageWeights } from '../engine/progressCalc.js';
import type { UserGoals } from '../models/progress.js';

function formatKg(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} kg`;
}

function formatSigned(value: number): string {
  if (Math.abs(value) < 0.05) return '0,0';
  const sign = value > 0 ? '+' : '−';
  return `${sign}${Math.abs(value).toFixed(1).replace('.', ',')}`;
}

export interface WeightTrendData {
  points: WeightPoint[];
  weeklyAvgLabel: string;
  diffLabel: string;
}

export function toWeightTrend(goals: UserGoals | null): WeightTrendData {
  const weekly = computeWeeklyAverageWeights(goals?.weightLogs ?? []);
  const points = weekly.map((entry, index) => ({
    weekLabel: `M${index + 1}`,
    kg: entry.averageKg,
  }));
  const last = weekly[weekly.length - 1];
  if (last === undefined) {
    return { points, weeklyAvgLabel: '—', diffLabel: 'Belum ada data' };
  }
  const base = goals?.startWeightKg ?? weekly[0]?.averageKg ?? last.averageKg;
  const diff = last.averageKg - base;
  return {
    points,
    weeklyAvgLabel: formatKg(last.averageKg),
    diffLabel: `${formatSigned(diff)} kg sejak mulai`,
  };
}
