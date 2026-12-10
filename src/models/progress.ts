// Fit Flow — Kontrak Model Progres & Backup (SPEC v1.0 §7, lines 195-242)
// Pure types. Import dari workout.ts, dilarang duplikasi kontrak.

import type { Equipment, Exercise, Workout } from './workout.js';

export interface SetLog {
  exerciseId: string;
  setIndex: number;
  targetReps: number;
  completedReps: number;
  weightKg: number | null;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  workoutName: string;
  startedAt: string;
  finishedAt: string;
  status: 'completed' | 'partial';
  sets: SetLog[];
}

export interface PersonalRecord {
  exerciseId: string;
  equipment: Equipment;
  maxWeightKg: number | null; // dumbbell: beban tertinggi (tie-break: reps)
  repsAtMax: number; // bodyweight: repetisi tertinggi dalam 1 set
  achievedAt: string;
}

export interface UserGoals {
  weeklySessionTarget: number; // default 3
  startWeightKg: number | null;
  targetWeightKg: number | null;
  weightLogs: Array<{ date: string; weightKg: number }>;
  defaultMuted: boolean; // default false (Mute Total)
  audioLanguage: 'en' | 'id'; // default 'en'
  themeMode: 'system' | 'light' | 'dark'; // default 'system'
}

/** Draft pemulihan otomatis sesi (key `active_session_draft`, SPEC §7). */
export interface ActiveSessionDraft {
  session: WorkoutSession;
  currentExerciseIndex: number;
  currentSetIndex: number;
}

/** Tipe data per key SharedPreferences (SPEC §7 pemetaan storage). */
export interface StorageData {
  exercises_custom: Exercise[];
  workouts_custom: Workout[];
  last_weights: Record<string, number>;
  history_YYYY_MM: Record<string, WorkoutSession[]>; // bulan "YYYY-MM" -> sesi
  personal_records: Record<string, PersonalRecord>;
  user_goals: UserGoals;
  active_session_draft: ActiveSessionDraft | null;
}

/** Payload Export/Import JSON (SPEC §7, atomic rollback backupRepo.ts). */
export interface BackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  data: StorageData;
}
