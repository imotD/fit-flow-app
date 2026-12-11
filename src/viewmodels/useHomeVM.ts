// Fit Flow — ViewModel tab Home (PBI-2.3). Memuat workout via workoutRepo.
// Presentational views tetap menerima WorkoutCardData; error -> fallback kosong.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import type { WorkoutCardData } from '../data/mockViews.js';
import { isOk } from '../models/result.js';
import { listWorkouts } from '../repositories/workoutRepo.js';

import { formatTodayLabel, splitWorkoutCards } from './homeMappers.js';

export interface HomeVM {
  todayLabel: string;
  builtInWorkouts: WorkoutCardData[];
  customWorkouts: WorkoutCardData[];
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
}

const GREETING_NAME = 'Tommy';
const WEEKLY_TARGET = 3;

export interface HomeVMAdapter {
  listWorkouts: () => ReturnType<typeof listWorkouts>;
  now: () => Date;
}

const defaultAdapter: HomeVMAdapter = {
  listWorkouts: () => listWorkouts(),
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
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const todayLabel = formatTodayLabel(adapter.now());

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await adapter.listWorkouts();
      if (!active) return;
      if (isOk(result)) {
        setCards(splitWorkoutCards(result.data));
        setErrorMessage(null);
      } else {
        setCards({ builtIn: [], custom: [] });
        setErrorMessage(result.error.message);
      }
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

  return {
    todayLabel,
    builtInWorkouts: cards.builtIn,
    customWorkouts: cards.custom,
    loading,
    errorMessage,
    reload,
    greetingName: GREETING_NAME,
    weeklyDone: cards.builtIn.length,
    weeklyTarget: WEEKLY_TARGET,
  };
}
