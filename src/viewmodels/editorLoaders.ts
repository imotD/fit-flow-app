// Fit Flow — Adapter & loader murni WorkoutEditor (PBI-2.3). Tanpa React.
// Dipisah dari hook agar useWorkoutEditorVM.ts tetap <150 baris.

import { EMPTY_EDITOR_WORKOUT, type EditorDraftInit } from '../data/editorConfig.js';
import type { ExerciseOption } from '../data/mockFullscreen.js';
import { isOk } from '../models/result.js';
import type { Exercise } from '../models/workout.js';
import {
  listExercises,
  saveCustomExercise,
} from '../repositories/exerciseRepo.js';
import {
  duplicateWorkout,
  getWorkout,
  saveCustom,
} from '../repositories/workoutRepo.js';

import type { EditorTarget } from './selectionStore.js';
import { toEditorExercises, toExerciseOptions } from './workoutMappers.js';

export interface EditorLoadResult {
  draft: EditorDraftInit;
  options: ExerciseOption[];
}

export type EditorLoadOutcome =
  | { ok: true; value: EditorLoadResult }
  | { ok: false; error: string };

export interface WorkoutEditorAdapter {
  getWorkout: (id: string) => ReturnType<typeof getWorkout>;
  listExercises: () => ReturnType<typeof listExercises>;
  duplicateWorkout: (id: string) => ReturnType<typeof duplicateWorkout>;
  saveCustom: (workout: Parameters<typeof saveCustom>[0]) => ReturnType<typeof saveCustom>;
  saveCustomExercise: (exercise: Exercise) => ReturnType<typeof saveCustomExercise>;
}

export const defaultEditorAdapter: WorkoutEditorAdapter = {
  getWorkout: (id) => getWorkout(id),
  listExercises: () => listExercises(),
  duplicateWorkout: (id) => duplicateWorkout(id),
  saveCustom: (workout) => saveCustom(workout),
  saveCustomExercise: (exercise) => saveCustomExercise(exercise),
};

/** Muat workout sumber untuk edit atau salin (tanpa menulis storage sebelum Simpan). */
function loadWorkoutForTarget(
  target: EditorTarget,
  adapter: WorkoutEditorAdapter,
): ReturnType<typeof getWorkout> {
  if (target.workoutId === null) return adapter.getWorkout('');
  return adapter.getWorkout(target.workoutId);
}

/** Muat draft + opsi sesuai target editor (create/edit/copy). */
export async function loadEditorTarget(
  target: EditorTarget,
  adapter: WorkoutEditorAdapter,
): Promise<EditorLoadOutcome> {
  const exercises = await adapter.listExercises();
  if (!isOk(exercises)) return { ok: false, error: exercises.error.message };
  const options = toExerciseOptions(exercises.data);
  if (target.mode === 'create' || target.workoutId === null) {
    return { ok: true, value: { draft: EMPTY_EDITOR_WORKOUT, options } };
  }
  const workout = await loadWorkoutForTarget(target, adapter);
  if (!isOk(workout)) return { ok: false, error: workout.error.message };
  const name = target.mode === 'copy' ? `${workout.data.name} (Salinan)` : workout.data.name;
  return {
    ok: true,
    value: {
      draft: { name, exercises: toEditorExercises(workout.data, exercises.data) },
      options,
    },
  };
}
