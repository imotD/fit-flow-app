// Fit Flow — Mapper murni Detail & Editor (PBI-2.3). Tanpa import view/native.
// Workout/Exercise -> bentuk presentasional; EditorExercise -> WorkoutItem.

import type { EditorExercise, EditorRestSec, EditorTempo } from '../data/editorConfig.js';
import { formatKgMultiplier, twoDigitIndex } from '../data/editorConfig.js';
import type { DetailExercise, ExerciseOption, MockWorkoutDetail } from '../data/mockFullscreen.js';
import { estimateWorkoutMinutes } from '../engine/workoutDuration.js';
import type {
  Exercise,
  Tempo,
  Workout,
  WorkoutItem,
} from '../models/workout.js';

const TEMPO_LABEL: Record<string, string> = {
  '2-0-2': '2-0-2',
  '3-1-2': '3-1-2',
  '2-1-2': '2-1-2',
  '2-0-4': '2-0-4',
};

function tempoToLabel(tempo: Tempo): EditorTempo {
  const key = `${tempo[0]}-${tempo[1]}-${tempo[2]}`;
  return (TEMPO_LABEL[key] as EditorTempo | undefined) ?? '2-0-2';
}

function clampRest(seconds: number): EditorRestSec {
  if (seconds <= 30) return 30;
  if (seconds <= 60) return 60;
  if (seconds <= 90) return 90;
  return 120;
}

function tempoToTuple(label: EditorTempo): Tempo {
  const [up, hold, down] = label.split('-').map((n) => Number(n));
  return [up ?? 2, hold ?? 0, down ?? 2];
}

/** Rangkai DetailExercise dari item + gerakan (fallback nama id). */
function toDetailExercise(
  item: WorkoutItem,
  index: number,
  exercisesById: Map<string, Exercise>,
): DetailExercise {
  const exercise = exercisesById.get(item.exerciseId);
  const tempoLabel = tempoToLabel(item.tempo);
  const setRep = `${item.sets} set · ${item.reps} rep · ${formatKgMultiplier(item.defaultWeightKg)}`;
  return {
    index: twoDigitIndex(index),
    name: exercise?.name ?? item.exerciseId,
    setRepLabel: setRep,
    tempoLabel,
  };
}

/** Workout + peta gerakan -> MockWorkoutDetail siap render. */
export function toWorkoutDetail(
  workout: Workout,
  exerciseList: Exercise[],
): MockWorkoutDetail {
  const exercisesById = new Map(exerciseList.map((exercise) => [exercise.id, exercise]));
  const exercises = workout.items.map((item, index) =>
    toDetailExercise(item, index, exercisesById),
  );
  const setCount = workout.items.reduce((sum, item) => sum + item.sets, 0);
  return {
    id: workout.id,
    name: workout.name,
    badge: workout.isBuiltIn ? 'WORKOUT BAWAAN' : 'WORKOUT KAMU',
    isCustom: !workout.isBuiltIn,
    icon: workout.isBuiltIn ? '▣' : '◈',
    durationLabel: `~${estimateWorkoutMinutes(workout)} MENIT`,
    movementCount: workout.items.length,
    setCount,
    exercises,
  };
}

/** Item workout -> EditorExercise (default gerakan baru dibuat pemanggil). */
export function toEditorExercise(
  item: WorkoutItem,
  exerciseList: Exercise[],
): EditorExercise {
  const exercise = exerciseList.find((entry) => entry.id === item.exerciseId);
  return {
    id: item.exerciseId,
    name: exercise?.name ?? item.exerciseId,
    sets: item.sets,
    reps: item.reps,
    weightKg: item.defaultWeightKg,
    tempo: tempoToLabel(item.tempo),
    restSec: clampRest(item.restSeconds),
  };
}

/** Seluruh item workout -> daftar EditorExercise. */
export function toEditorExercises(
  workout: Workout,
  exerciseList: Exercise[],
): EditorExercise[] {
  return workout.items.map((item) => toEditorExercise(item, exerciseList));
}

/** EditorExercise -> WorkoutItem siap validasi/simpan. */
export function toWorkoutItem(editor: EditorExercise): WorkoutItem {
  return {
    exerciseId: editor.id,
    sets: editor.sets,
    reps: editor.reps,
    tempo: tempoToTuple(editor.tempo),
    restSeconds: editor.restSec,
    defaultWeightKg: editor.weightKg,
  };
}

/** Daftar Exercise -> opsi picker (id + nama). */
export function toExerciseOptions(exerciseList: Exercise[]): ExerciseOption[] {
  return exerciseList.map((exercise) => ({ id: exercise.id, name: exercise.name }));
}

/** Gerakan custom default (bodyweight, core) untuk opsi editor baru. */
export function newCustomExercise(id: string, name: string): Exercise {
  return {
    id,
    name,
    equipment: 'bodyweight',
    muscleGroup: 'core',
    targetMuscles: [],
    isUnilateral: false,
    instructions: [],
    images: null,
    isBuiltIn: false,
  };
}
