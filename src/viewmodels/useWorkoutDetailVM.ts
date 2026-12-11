// Fit Flow — ViewModel WorkoutDetail (PBI-2.3). Muat detail, salin, hapus.
// Error handling lewat Result; view tetap presentational.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import type { MockWorkoutDetail } from '../data/mockFullscreen.js';
import { isOk } from '../models/result.js';
import {
  deleteCustom,
  duplicateWorkout,
  getWorkout,
} from '../repositories/workoutRepo.js';
import { listExercises } from '../repositories/exerciseRepo.js';

import { toWorkoutDetail } from './workoutMappers.js';

export interface WorkoutDetailVM {
  data: MockWorkoutDetail | null;
  loading: boolean;
  errorMessage: string | null;
  /** Salin workout -> id salinan baru (null jika gagal). */
  duplicate: () => Promise<string | null>;
  /** Hapus workout custom; resolve true bila terhapus. */
  remove: () => Promise<boolean>;
}

export interface WorkoutDetailAdapter {
  getWorkout: (id: string) => ReturnType<typeof getWorkout>;
  listExercises: () => ReturnType<typeof listExercises>;
  duplicateWorkout: (id: string) => ReturnType<typeof duplicateWorkout>;
  deleteCustom: (id: string) => ReturnType<typeof deleteCustom>;
}

const defaultAdapter: WorkoutDetailAdapter = {
  getWorkout: (id) => getWorkout(id),
  listExercises: () => listExercises(),
  duplicateWorkout: (id) => duplicateWorkout(id),
  deleteCustom: (id) => deleteCustom(id),
};

/** Muat detail workout berdasarkan id + aksi salin/hapus. */
export function useWorkoutDetailVM(
  workoutId: string | null,
  adapter: WorkoutDetailAdapter = defaultAdapter,
): WorkoutDetailVM {
  const [data, setData] = useState<MockWorkoutDetail | null>(null);
  const [loading, setLoading] = useState(workoutId !== null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (workoutId === null) {
      setData(null);
      setLoading(false);
      return;
    }
    let active = true;
    void (async () => {
      const [workout, exercises] = await Promise.all([
        adapter.getWorkout(workoutId),
        adapter.listExercises(),
      ]);
      if (!active) return;
      if (!isOk(workout)) {
        setErrorMessage(workout.error.message);
        setData(null);
      } else if (!isOk(exercises)) {
        setErrorMessage(exercises.error.message);
        setData(null);
      } else {
        setData(toWorkoutDetail(workout.data, exercises.data));
        setErrorMessage(null);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [workoutId, adapter]);

  const duplicate = useCallback(async (): Promise<string | null> => {
    if (workoutId === null) return null;
    const result = await adapter.duplicateWorkout(workoutId);
    if (!isOk(result)) {
      setErrorMessage(result.error.message);
      return null;
    }
    return result.data.id;
  }, [workoutId, adapter]);

  const remove = useCallback(async (): Promise<boolean> => {
    if (workoutId === null) return false;
    const result = await adapter.deleteCustom(workoutId);
    if (!isOk(result)) {
      setErrorMessage(result.error.message);
      return false;
    }
    return true;
  }, [workoutId, adapter]);

  return { data, loading, errorMessage, duplicate, remove };
}
