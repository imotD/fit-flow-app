// Fit Flow — ViewModel WorkoutEditor (PBI-2.3). Muat target, simpan, custom.
// create: draft kosong; edit: muat custom; copy: duplikasi sumber ke draft baru.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import { EMPTY_EDITOR_WORKOUT, type EditorDraftInit } from '../data/editorConfig.js';
import type { ExerciseOption } from '../data/mockFullscreen.js';
import { isOk } from '../models/result.js';

import {
  defaultEditorAdapter,
  loadEditorTarget,
  type WorkoutEditorAdapter,
} from './editorLoaders.js';
import type { EditorTarget } from './selectionStore.js';
import { newCustomExercise, toWorkoutItem } from './workoutMappers.js';

export interface WorkoutEditorVM {
  data: EditorDraftInit;
  exerciseOptions: ExerciseOption[];
  loading: boolean;
  errorMessage: string | null;
  /** Simpan draft; resolve workout id bila sukses, null bila gagal. */
  save: (draft: EditorDraftInit) => Promise<string | null>;
  /** Tambah gerakan custom; resolve opsi baru atau null. */
  addCustomExercise: (name: string) => Promise<ExerciseOption | null>;
}

/** Hook data editor; adapter injectable untuk unit test murni. */
export function useWorkoutEditorVM(
  target: EditorTarget,
  adapter: WorkoutEditorAdapter = defaultEditorAdapter,
): WorkoutEditorVM {
  const [data, setData] = useState<EditorDraftInit>(EMPTY_EDITOR_WORKOUT);
  const [exerciseOptions, setExerciseOptions] = useState<ExerciseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void (async () => {
      const loaded = await loadEditorTarget(target, adapter);
      if (!active) return;
      if (loaded.ok) {
        setData(loaded.value.draft);
        setExerciseOptions(loaded.value.options);
        setErrorMessage(null);
      } else {
        setErrorMessage(loaded.error);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [target, adapter]);

  const save = useCallback(
    async (draft: EditorDraftInit): Promise<string | null> => {
      const isEdit = target.mode === 'edit' && target.workoutId !== null;
      const result = await adapter.saveCustom({
        id: isEdit ? target.workoutId! : `w_new_${Date.now()}`,
        name: draft.name,
        isBuiltIn: false,
        ...(target.mode === 'copy' && target.workoutId !== null
          ? { copiedFromId: target.workoutId }
          : {}),
        items: draft.exercises.map(toWorkoutItem),
        updatedAt: new Date().toISOString(),
      });
      if (!isOk(result)) {
        setErrorMessage(result.error.message);
        return null;
      }
      return result.data.id;
    },
    [target, adapter],
  );

  const addCustomExercise = useCallback(
    async (name: string): Promise<ExerciseOption | null> => {
      const id = `custom_${Date.now()}`;
      const result = await adapter.saveCustomExercise(newCustomExercise(id, name));
      if (!isOk(result)) {
        setErrorMessage(result.error.message);
        return null;
      }
      const option: ExerciseOption = { id: result.data.id, name: result.data.name };
      setExerciseOptions((prev) => [...prev, option]);
      return option;
    },
    [adapter],
  );

  return { data, exerciseOptions, loading, errorMessage, save, addCustomExercise };
}
