// Fit Flow — Kontrak Model Inti Workout (SPEC v1.0 §7, lines 160-193)
// Pure types + konstanta soundId. Dilarang logic bisnis di file ini.

export type Equipment = 'bodyweight' | 'dumbbell';

export type MuscleGroup = 'chest' | 'legs' | 'back' | 'shoulders' | 'arms' | 'core';

/** [naik, tahan, turun] dalam detik, default [2, 0, 2]. Mutable tuple (SPEC §7). */
export type Tempo = [number, number, number];

export interface Exercise {
  id: string; // slug unik, mis. "db-goblet-squat"
  name: string;
  equipment: Equipment;
  muscleGroup: MuscleGroup;
  targetMuscles: string[];
  isUnilateral: boolean; // true jika 1 sisi = 1 set
  instructions: string[];
  images: { start: string; end: string } | null;
  isBuiltIn: boolean;
}

export interface WorkoutItem {
  exerciseId: string;
  sets: number;
  reps: number; // min 1, max 20
  tempo: Tempo;
  restSeconds: number;
  defaultWeightKg: number | null; // standar berat per 1 dumbbell (kg)
}

export interface Workout {
  id: string;
  name: string;
  isBuiltIn: boolean;
  copiedFromId?: string;
  items: WorkoutItem[];
  updatedAt: string;
}

/**
 * Konvensi soundId (SPEC §5): hitungan angka count_en_1..count_en_20,
 * aba-aba siap countdown_3/2/1/go, micro-cue tempo, dan penanda transisi.
 */
export const SOUND_IDS = [
  'count_en_1',
  'count_en_2',
  'count_en_3',
  'count_en_4',
  'count_en_5',
  'count_en_6',
  'count_en_7',
  'count_en_8',
  'count_en_9',
  'count_en_10',
  'count_en_11',
  'count_en_12',
  'count_en_13',
  'count_en_14',
  'count_en_15',
  'count_en_16',
  'count_en_17',
  'count_en_18',
  'count_en_19',
  'count_en_20',
  'countdown_3',
  'countdown_2',
  'countdown_1',
  'countdown_go',
  'tick_up',
  'tick_down',
  'sfx_rest',
  'sfx_next_exercise',
  'sfx_workout_done',
] as const;

export type SoundId = (typeof SOUND_IDS)[number];
