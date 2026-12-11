// Fit Flow — ViewModel tab Home (PBI-2.3/3.3). Workout + draft pemulihan.
// Presentational views tetap menerima WorkoutCardData/DraftSummary; error -> fallback.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import type { DraftSummary, WorkoutCardData } from '../data/mockViews.js';
import { countSessionsInWeek } from '../engine/progressCalc.js';
import { isOk } from '../models/result.js';
import {
  clearActiveDraft,
  loadActiveDraft,
  loadMonthHistory,
} from '../repositories/historyRepo.js';
import { listWorkouts } from '../repositories/workoutRepo.js';

import { formatTodayLabel, splitWorkoutCards, toDraftSummary } from './homeMappers.js';

export interface HomeVM {
  todayLabel: string;
  builtInWorkouts: WorkoutCardData[];
  customWorkouts: WorkoutCardData[];
  draft: DraftSummary | null;
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
  discardDraft: () => void;
}

const GREETING_NAME = 'Tommy';

/** Pesan ringkas dari cause tak terduga agar loading tidak menggantung tanpa info. */
function messageFromCause(cause: unknown): string {
  if (cause instanceof Error && cause.message.length > 0) return cause.message;
  if (typeof cause === 'string' && cause.length > 0) return cause;
  return 'unknown error';
}

export interface HomeVMAdapter {
  listWorkouts: () => ReturnType<typeof listWorkouts>;
  loadDraft: () => ReturnType<typeof loadActiveDraft>;
  clearDraft: () => ReturnType<typeof clearActiveDraft>;
  loadMonthHistory: (month: string) => ReturnType<typeof loadMonthHistory>;
  now: () => Date;
}

const defaultAdapter: HomeVMAdapter = {
  listWorkouts: () => listWorkouts(),
  loadDraft: () => loadActiveDraft(),
  clearDraft: () => clearActiveDraft(),
  loadMonthHistory: (month) => loadMonthHistory(month),
  now: () => new Date(),
};

/** Hook data Home; adapter injectable untuk unit test murni. */
export function useHomeVM(adapter: HomeVMAdapter = defaultAdapter): HomeVM & {
  greetingName: string;
  weeklyDone: number;
} {
  const [cards, setCards] = useState<{ builtIn: WorkoutCardData[]; custom: WorkoutCardData[] }>({
    builtIn: [],
    custom: [],
  });
  const [draft, setDraft] = useState<DraftSummary | null>(null);
  const [weeklyDone, setWeeklyDone] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const todayLabel = formatTodayLabel(adapter.now());

  useEffect(() => {
    let active = true;
    const load = async (): Promise<void> => {
      try {
        const now = adapter.now();
        const month = now.toISOString().slice(0, 7);
        const [result, draftResult, historyResult] = await Promise.all([
          adapter.listWorkouts(),
          adapter.loadDraft(),
          adapter.loadMonthHistory(month),
        ]);
        if (!active) return;
        const workouts = isOk(result) ? result.data : [];
        if (isOk(result)) {
          setCards(splitWorkoutCards(result.data));
          setErrorMessage(null);
        } else {
          setCards({ builtIn: [], custom: [] });
          setErrorMessage(result.error.message);
        }
        setDraft(isOk(draftResult) ? toDraftSummary(draftResult.data, workouts) : null);
        setWeeklyDone(isOk(historyResult) ? countSessionsInWeek(historyResult.data, now) : 0);
        setLoading(false);
      } catch (cause) {
        if (!active) return;
        setCards({ builtIn: [], custom: [] });
        setDraft(null);
        setWeeklyDone(0);
        setErrorMessage(messageFromCause(cause));
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [adapter, reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  const discardDraft = useCallback(() => {
    void (async () => {
      const result = await adapter.clearDraft();
      if (isOk(result)) setDraft(null);
      else setErrorMessage(result.error.message);
    })();
  }, [adapter]);

  return {
    todayLabel,
    builtInWorkouts: cards.builtIn,
    customWorkouts: cards.custom,
    draft,
    loading,
    errorMessage,
    reload,
    discardDraft,
    greetingName: GREETING_NAME,
    weeklyDone,
  };
}
