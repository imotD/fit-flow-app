// Fit Flow — ViewModel tab Progres (PBI-3.3): kalender, berat, beban, PR.
// Lazy-load satu bulan aktif; navigasi bulan memuat riwayat saat dipilih.

import { useCallback, useEffect, useMemo, useState } from '@lynx-js/react';

import type { MonthCalendarData } from '../data/mockCalendar.js';
import type { ProgressMockData } from '../data/mockProgress.js';
import type { UserGoals, WorkoutSession } from '../models/progress.js';
import { isOk } from '../models/result.js';
import type { Exercise } from '../models/workout.js';
import { listExercises } from '../repositories/exerciseRepo.js';
import { loadMonthHistory, loadUserGoals } from '../repositories/historyRepo.js';

import { buildCalendar, buildMonthKeys } from './progressCalendarMappers.js';
import { buildProgressData } from './progressLoadMappers.js';

export const PROGRESS_MONTH_WINDOW = 12;

export interface ProgressVMAdapter {
  loadMonthHistory: (month: string) => ReturnType<typeof loadMonthHistory>;
  loadUserGoals: () => ReturnType<typeof loadUserGoals>;
  listExercises: () => ReturnType<typeof listExercises>;
  now: () => Date;
}

const defaultAdapter: ProgressVMAdapter = {
  loadMonthHistory: (month) => loadMonthHistory(month),
  loadUserGoals: () => loadUserGoals(),
  listExercises: () => listExercises(),
  now: () => new Date(),
};

export interface ProgressVM {
  months: MonthCalendarData[];
  monthIndex: number;
  data: ProgressMockData;
  selectedExercise: number;
  loading: boolean;
  errorMessage: string | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectExercise: (index: number) => void;
}

export function useProgressVM(adapter: ProgressVMAdapter = defaultAdapter): ProgressVM {
  const now = useMemo(() => adapter.now(), [adapter]);
  const monthKeys = useMemo(() => buildMonthKeys(now, PROGRESS_MONTH_WINDOW), [now]);
  const [monthIndex, setMonthIndex] = useState(monthKeys.length - 1);
  const [calendars, setCalendars] = useState<Record<string, MonthCalendarData>>({});
  const [sessions, setSessions] = useState<Record<string, WorkoutSession[]>>({});
  const [goals, setGoals] = useState<UserGoals | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [goalsRes, exercisesRes] = await Promise.all([
        adapter.loadUserGoals(),
        adapter.listExercises(),
      ]);
      if (!active) return;
      if (isOk(goalsRes)) setGoals(goalsRes.data);
      else setErrorMessage(goalsRes.error.message);
      if (isOk(exercisesRes)) setExercises(exercisesRes.data);
      else setErrorMessage(exercisesRes.error.message);
    })();
    return () => {
      active = false;
    };
  }, [adapter]);

  const activeKey = monthKeys[monthIndex] ?? monthKeys[monthKeys.length - 1] ?? '';
  useEffect(() => {
    if (activeKey === '') return;
    if (sessions[activeKey] !== undefined) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void (async () => {
      const result = await adapter.loadMonthHistory(activeKey);
      if (!active) return;
      const loaded = isOk(result) ? result.data : [];
      if (!isOk(result)) setErrorMessage(result.error.message);
      setSessions((prev) => ({ ...prev, [activeKey]: loaded }));
      setCalendars((prev) => ({ ...prev, [activeKey]: buildCalendar(activeKey, loaded, now) }));
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [activeKey, adapter, now, sessions]);

  const months = useMemo(
    () => monthKeys.map((key) => calendars[key] ?? buildCalendar(key, [], now)),
    [monthKeys, calendars, now],
  );
  const derived = useMemo(
    () =>
      buildProgressData({
        sessions: sessions[activeKey] ?? [],
        goals,
        exercises,
        now,
        selectedExerciseId,
      }),
    [sessions, activeKey, goals, exercises, now, selectedExerciseId],
  );
  const selectedExercise = Math.max(0, derived.loadExerciseIds.indexOf(selectedExerciseId ?? ''));

  const onPrevMonth = useCallback(() => setMonthIndex((i) => Math.max(0, i - 1)), []);
  const onNextMonth = useCallback(
    () => setMonthIndex((i) => Math.min(monthKeys.length - 1, i + 1)),
    [monthKeys.length],
  );
  const onSelectExercise = useCallback(
    (index: number) => {
      const id = derived.loadExerciseIds[index];
      if (id !== undefined) setSelectedExerciseId(id);
    },
    [derived.loadExerciseIds],
  );

  return {
    months,
    monthIndex,
    data: derived.data,
    selectedExercise,
    loading,
    errorMessage,
    onPrevMonth,
    onNextMonth,
    onSelectExercise,
  };
}
