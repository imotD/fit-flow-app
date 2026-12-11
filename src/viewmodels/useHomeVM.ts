// Fit Flow — ViewModel tab Home (PBI-2.3/3.3). Workout + draft pemulihan.
// Presentational views tetap menerima WorkoutCardData/DraftSummary; error -> fallback.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import type { DraftSummary, WorkoutCardData } from '../data/mockViews.js';
import { isOk } from '../models/result.js';
import {
  clearActiveDraft,
  loadActiveDraft,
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
const WEEKLY_TARGET = 3;

export interface HomeVMAdapter {
  listWorkouts: () => ReturnType<typeof listWorkouts>;
  loadDraft: () => ReturnType<typeof loadActiveDraft>;
  clearDraft: () => ReturnType<typeof clearActiveDraft>;
  now: () => Date;
}

const defaultAdapter: HomeVMAdapter = {
  listWorkouts: () => listWorkouts(),
  loadDraft: () => loadActiveDraft(),
  clearDraft: () => clearActiveDraft(),
  now: () => new Date(),
};

/** Hook data Home; adapter injectable untuk unit test murni. */
export function useHomeVM(adapter: HomeVMAdapter = defaultAdapter): HomeVM & {
  greetingName: string;
  weeklyDone: number;
  weeklyTarget: number;
} {
  const [cards, setCards] = useState<{ builtIn: WorkoutCardData[]; custom: WorkoutCardData[] }>({
    builtIn: [],
    custom: [],
  });
  const [draft, setDraft] = useState<DraftSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const todayLabel = formatTodayLabel(adapter.now());

  useEffect(() => {
    let active = true;
    void (async () => {
      const [result, draftResult] = await Promise.all([
        adapter.listWorkouts(),
        adapter.loadDraft(),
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
      setLoading(false);
    })();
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
    weeklyDone: cards.builtIn.length,
    weeklyTarget: WEEKLY_TARGET,
  };
}
