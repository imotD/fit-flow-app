// Fit Flow — Mapper murni kalender, streak, & tren berat (PBI-3.3).
// Tanpa IO; waktu referensi di-inject agar deterministik.

import type { DayStatus, MonthCalendarData } from '../data/mockCalendar.js';
import type { StreakData } from '../data/mockProgress.js';
import { computeWeeklyStreak } from '../engine/progressCalc.js';
import type { WorkoutSession } from '../models/progress.js';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAYS_PER_WEEK = 7;
const MS_PER_DAY = 86_400_000;

export function monthKeyOf(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function monthLabelOf(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return `${MONTH_NAMES[(month ?? 1) - 1] ?? key} ${year ?? ''}`;
}

/** Daftar kunci bulan (lama -> baru) berakhir di bulan `now`. */
export function buildMonthKeys(now: Date, count: number): string[] {
  const keys: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    keys.push(monthKeyOf(date));
  }
  return keys;
}

function collectStatuses(
  sessions: ReadonlyArray<WorkoutSession>,
  key: string,
): Map<number, DayStatus> {
  const statuses = new Map<number, DayStatus>();
  for (const session of sessions) {
    const date = new Date(session.finishedAt);
    if (Number.isNaN(date.getTime()) || monthKeyOf(date) !== key) continue;
    const day = date.getUTCDate();
    if (session.status === 'completed' || !statuses.has(day)) {
      statuses.set(day, session.status);
    }
  }
  return statuses;
}

export function buildCalendar(
  key: string,
  sessions: ReadonlyArray<WorkoutSession>,
  now: Date,
): MonthCalendarData {
  const [year, month] = key.split('-').map(Number);
  const safeYear = year ?? 1970;
  const safeMonth = month ?? 1;
  const statuses = collectStatuses(sessions, key);
  const totalDays = new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
  const leadingBlanks = (new Date(Date.UTC(safeYear, safeMonth - 1, 1)).getUTCDay() + 6) % 7;
  const days = Array.from({ length: totalDays }, (_, i) => ({
    day: i + 1,
    status: statuses.get(i + 1) ?? null,
  }));
  return {
    label: monthLabelOf(key),
    leadingBlanks,
    days,
    todayDay: monthKeyOf(now) === key ? now.getUTCDate() : null,
  };
}

function weekStartMs(iso: string): number | null {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  const day = new Date(time).getUTCDay();
  const sinceMonday = (day + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return time - (time % MS_PER_DAY) - sinceMonday * MS_PER_DAY;
}

function completedWeeks(sessions: ReadonlyArray<WorkoutSession>): Set<number> {
  const weeks = new Set<number>();
  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    const start = weekStartMs(session.finishedAt);
    if (start !== null) weeks.add(start);
  }
  return weeks;
}

/** Rentetan minggu berurutan terpanjang. */
function longestRun(weeks: Set<number>): number {
  const sorted = [...weeks].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const week of sorted) {
    run = prev !== null && week - prev === DAYS_PER_WEEK * MS_PER_DAY ? run + 1 : 1;
    best = Math.max(best, run);
    prev = week;
  }
  return best;
}

export function toStreak(
  sessions: ReadonlyArray<WorkoutSession>,
  now: Date,
): StreakData {
  const weeks = completedWeeks(sessions);
  const currentWeeks = computeWeeklyStreak(sessions, now);
  const cursor = weekStartMs(now.toISOString());
  const weekIndicators = [0, 1, 2, 3].map(
    (offset) => cursor !== null && weeks.has(cursor - offset * DAYS_PER_WEEK * MS_PER_DAY),
  );
  return {
    currentWeeks,
    recordWeeks: Math.max(currentWeeks, longestRun(weeks)),
    weekIndicators,
  };
}
