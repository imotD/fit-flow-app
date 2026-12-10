// Fit Flow — Transisi antar-fase workoutMachine (SPEC v1.0 §5, PBI-0.4).
// Semua fungsi murni: (state, nowMs) -> state baru, tanpa Date.now().

import type { SoundId, Tempo, WorkoutItem } from '../models/workout.js';
import type { SetLog, WorkoutSession } from '../models/progress.js';
import { createDriftTimer, type DriftTimer } from './driftTimer.js';
import type { AudioPhase } from './audioCuePlanner.js';
import { playSoundIf, WINDOW_START_MS, type EngineEffect, type Phase, type WorkoutState } from './machineTypes.js';

export function currentItem(state: WorkoutState): WorkoutItem {
  const item = state.workout.items[state.exerciseIndex];
  if (!item) throw new Error(`exerciseIndex di luar jangkauan: ${state.exerciseIndex}`);
  return item;
}

/** SetLog set berjalan; completedReps = jumlah rep PENUH terakhir (SPEC §5). */
export function logCurrentSet(state: WorkoutState): SetLog {
  const item = currentItem(state);
  return {
    exerciseId: item.exerciseId,
    setIndex: state.setIndex,
    targetReps: item.reps,
    completedReps: state.completedReps,
    weightKg: item.defaultWeightKg,
  };
}

function withPhaseEntry(state: WorkoutState, phase: Phase, nowMs: number, tempo: Tempo | null): WorkoutState {
  const timer: DriftTimer = createDriftTimer(nowMs);
  const audioPhase: AudioPhase | null = tempo === null ? null : 'UP';
  return { ...state, phase, timer, lastElapsedMs: WINDOW_START_MS, audioPhase, pausedFrom: null };
}

export function enterActiveSet(state: WorkoutState, nowMs: number): WorkoutState {
  const next = withPhaseEntry(state, 'ACTIVE_SET', nowMs, currentItem(state).tempo);
  return { ...next, completedReps: 0 };
}

export function enterCountdown(state: WorkoutState, nowMs: number): WorkoutState {
  return withPhaseEntry(state, 'COUNTDOWN', nowMs, null);
}

export function enterRest(state: WorkoutState, nowMs: number): WorkoutState {
  return withPhaseEntry(state, 'REST', nowMs, null);
}

export function enterSummary(state: WorkoutState, nowMs: number): WorkoutState {
  return withPhaseEntry(state, 'SUMMARY', nowMs, null);
}

/** Pindah gerakan berikutnya (set = 0); sudah terakhir -> SUMMARY (SPEC §5 SKIP). */
export function advanceExercise(state: WorkoutState, nowMs: number): WorkoutState {
  if (state.exerciseIndex + 1 >= state.workout.items.length) return enterSummary(state, nowMs);
  const moved: WorkoutState = { ...state, exerciseIndex: state.exerciseIndex + 1, setIndex: 0 };
  return enterCountdown(moved, nowMs);
}

/** REST selesai -> set berikutnya, gerakan berikutnya (COUNTDOWN), atau SUMMARY. */
export function advanceAfterRest(state: WorkoutState, nowMs: number): WorkoutState {
  const item = currentItem(state);
  if (state.setIndex + 1 < item.sets) return enterActiveSet({ ...state, setIndex: state.setIndex + 1 }, nowMs);
  return advanceExercise(state, nowMs);
}

const ENTRY_SFX: Partial<Record<Phase, SoundId>> = {
  REST: 'sfx_rest',
  COUNTDOWN: 'sfx_next_exercise',
  SUMMARY: 'sfx_workout_done',
};

/** Suara transisi fase target, otomatis dibungkam saat Mute Total. */
export function entryEffects(phase: Phase, isMuted: boolean): EngineEffect[] {
  return playSoundIf(ENTRY_SFX[phase] ?? null, isMuted);
}

/** 'completed' hanya bila seluruh set tercatat & rep penuh; selain itu 'partial'. */
export function sessionStatus(state: WorkoutState): 'completed' | 'partial' {
  const plannedSets = state.workout.items.reduce((total, item) => total + item.sets, 0);
  const allFull = state.logs.every((log) => log.completedReps === log.targetReps);
  return state.logs.length === plannedSets && allFull ? 'completed' : 'partial';
}

export function buildSession(state: WorkoutState, finishedAtMs: number): WorkoutSession {
  const startedAtMs = state.startedAtMs ?? finishedAtMs;
  return {
    id: `${state.workout.id}_${startedAtMs}`,
    workoutId: state.workout.id,
    workoutName: state.workout.name,
    startedAt: new Date(startedAtMs).toISOString(),
    finishedAt: new Date(finishedAtMs).toISOString(),
    status: sessionStatus(state),
    sets: state.logs,
  };
}
